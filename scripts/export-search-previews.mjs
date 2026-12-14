/**
 * Export the two compiled search pages for offline review. No rebuild, server,
 * network, credentials or production form handling. From the website checkout:
 *
 *   node scripts/export-search-previews.mjs --check
 *   node scripts/export-search-previews.mjs --out "C:\path\to\Previews"
 *
 * Add --replace to update an existing pair after checking the build. Generate
 * both pages in memory and validate them before writing either one.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import ts from "typescript";

const require = createRequire(import.meta.url);
// Use the same HTML parser shipped with the installed Next.js build.
const { parse } = require("next/dist/compiled/node-html-parser");
const root = fileURLToPath(new URL("../", import.meta.url));
const app = path.join(root, ".next/server/app");
const read = (file) => readFileSync(file, "utf8");
const mime = {
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
  ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
  ".gif": "image/gif",
};

function localFile(raw, base = "/") {
  const origin = "https://offline.invalid";
  const url = new URL(raw, new URL(base, origin));
  assert.equal(url.origin, origin, "Remote asset in preview. Use a local file.");
  if (url.pathname === "/_next/image") return localFile(url.searchParams.get("url"));
  const built = url.pathname.startsWith("/_next/static/");
  const dir = realpathSync(path.join(root, built ? ".next/static" : "public"));
  const name = decodeURIComponent(url.pathname.slice(built ? "/_next/static/".length : 1));
  const file = realpathSync(path.resolve(dir, name));
  const rel = path.relative(dir, file);
  assert(!rel.startsWith("..") && !path.isAbsolute(rel), "Asset outside the public/build directories");
  return file;
}

function pageAssets() {
  const cache = new Map();
  function asset(raw, base) {
    if (/^data:(?:image|font)\//i.test(raw) || raw.startsWith("#")) return raw;
    const file = localFile(raw, base);
    if (!cache.has(file)) {
      const type = mime[path.extname(file).toLowerCase()];
      assert(type, "Unsupported asset type " + file);
      cache.set(file, "data:" + type + ";base64," + readFileSync(file).toString("base64"));
    }
    return cache.get(file);
  }
  function inlineCss(css, base = "/") {
    assert(!/@import\b|<\/style/i.test(css), "Unexpected stylesheet dependency");
    return css.replace(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)]+?))\s*\)/gi,
      (_, double, single, bare) => 'url("' + asset(double ?? single ?? bare, base) + '")');
  }
  return { asset, inlineCss, cache };
}

function pageStyles(doc, assets) {
  const styles = doc.querySelectorAll('head link[rel="stylesheet"], head style').map((node) => {
    if (node.localName === "style") return assets.inlineCss(node.rawText);
    const href = node.getAttribute("href");
    const file = localFile(href);
    assert.equal(path.extname(file), ".css");
    return assets.inlineCss(read(file), href);
  }).join("\n");
  assert(styles.includes("data:font/woff2"), "Missing local Next fonts");
  return styles;
}

function makeInert(main, assets) {
  for (const sub of main.querySelectorAll("script, iframe, link, style, object, embed, base, meta, noscript, source, input[type=hidden], input[hidden]")) {
    sub.remove();
  }
  for (const el of [main, ...main.querySelectorAll("*")]) {
    for (const [attr, value] of Object.entries(el.attributes)) {
      const name = attr.toLowerCase();
      if (/^on|^(?:integrity|nonce|ping|download|target|srcset|sizes|srcdoc|action|formaction|method|formmethod|autofocus|contenteditable|formtarget|data-track)$/.test(name)) {
        el.removeAttribute(attr);
      } else if (name === "href" || name === "xlink:href") {
        if (!value.startsWith("#")) {
          el.removeAttribute(attr);
          if (el.localName === "a") {
            el.setAttribute("aria-disabled", "true");
            el.setAttribute("title", "Link disabled in this offline preview");
          }
        }
      } else if (name === "src" || name === "poster") {
        el.setAttribute(attr, assets.asset(value));
      } else if (name === "style" && /url\(/i.test(value)) {
        el.setAttribute(attr, assets.inlineCss(value));
      }
    }
    if (el.localName === "form") el.setAttribute("autocomplete", "off");
    if (["input", "textarea", "select"].includes(el.localName)) {
      el.setAttribute("disabled", "");
      el.removeAttribute("name");
      if (el.localName === "input") el.removeAttribute("value");
    }
    if (el.localName === "button") {
      if (el.getAttribute("type") === "submit") {
        el.setAttribute("disabled", "");
        el.setAttribute("data-preview-cta", "");
      }
      el.setAttribute("type", "button");
    }
  }
  const form = main.querySelector("#lead-dialog form");
  assert(form, "The request dialog must include the compiled form");
  form.insertAdjacentHTML("beforeend", '<p role="note" style="font-size:13px;line-height:1.4;margin-top:10px">Offline preview. Contact fields and sending are disabled.</p>');
}

// Reuse the production motion, gallery and lightbox handler. The preview
// replaces only the React form controller, with no storage or network effects.
function demoForm(page) {
  const dialog = page.querySelector("#lead-dialog");
  const name = page.dataset.platform === "google" ? "Google Ads" : "Meta Ads";
  const title = dialog.querySelector("[data-request-title]");
  const hint = dialog.querySelector("[data-request-hint]");
  const submit = dialog.querySelector("[data-preview-cta]");
  const label = submit.querySelector("[data-request-label],span") || submit;
  const text = [...label.childNodes].find((node) => node.nodeType === 3 && node.data.trim());
  let opener;
  let previousOverflow;
  page.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-offer]");
    if (!button) return;
    const audit = button.dataset.offer === "existing";
    const credit = dialog.querySelector("[data-launch-credit]");
    if (credit) {
      credit.hidden = audit;
      hint.hidden = !audit;
    }
    const offer = audit ? "account audit" : "launch plan";
    title.textContent = "Free " + name + " " + offer;
    hint.textContent = audit ? "Get three priority fixes and a tracking check." : "See what to test first and how much to budget.";
    if (text) text.data = "Get my free " + offer;
    else label.textContent = "Get my free " + offer;
    opener = button;
    previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    dialog.scrollTop = 0;
    dialog.querySelector("[data-dismiss]")?.focus({ preventScroll: true });
  });
  dialog.addEventListener("click", (e) => {
    if (e.target.closest("[data-dismiss]")) dialog.close();
    if (e.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.style.overflow = previousOverflow || "";
    opener?.focus({ preventScroll: true });
  });
  document.addEventListener("submit", (e) => e.preventDefault(), true);
}

function browserCode(source) {
  const result = ts.transpileModule(source, {
    fileName: "enhance.ts",
    compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, removeComments: true },
    reportDiagnostics: true,
  });
  assert.equal(result.diagnostics?.length, 0, "Unable to compile the local interaction module");
  const code = result.outputText;
  assert(code.includes("function enhanceSearchPage"), "Unexpected enhancement entry point");
  assert(!/<\/script|(?:\bimport\b|XMLHttpRequest|sendBeacon|window\.open|location\.(?:assign|replace)|document\.cookie|\bfetch\s*\()/i.test(code),
    "Offline interaction module must not load anything");
  return [code, demoForm.toString(), 'const page = document.querySelector("[data-platform]");',
    "demoForm(page);", "enhanceSearchPage(page);"].join("\n").replace(/\r\n/g, "\n");
}

function verifyPage(main, platform) {
  const page = main.querySelector('[id="top"][data-platform="' + platform + '"]');
  assert(page, "Missing page wrapper " + platform);
  for (const selector of ['button[data-offer="launch"]', 'button[data-offer="existing"]',
    'dialog#lead-dialog [data-dismiss]', '#lead-dialog [data-request-title]', '#lead-dialog [data-request-hint]',
    "#lead-dialog [data-preview-cta]", 'button[data-view-report="0"]', "[data-gallery] button[data-report] img",
    "[data-lightbox]", "details summary"]) {
    assert(page.querySelector(selector), "Missing " + selector + " in " + platform + " build. Check the local build is current.");
  }
  assert(!main.querySelector("script, iframe, object, link, [action], [srcset], [formaction], [type=submit]"));
  for (const node of main.querySelectorAll("input, textarea, select, [data-preview-cta]")) assert(node.hasAttribute("disabled"));
  for (const anchor of main.querySelectorAll("[href]")) assert(anchor.getAttribute("href").startsWith("#"));
  const images = main.querySelectorAll("img");
  for (const image of images) {
    if (!image.hasAttribute("src") && image.closest("[data-lightbox]")) continue;
    assert(/^data:image\/[\w.+-]+;base64,/.test(image.getAttribute("src") || ""), "Missing image");
  }
  return { images: images.length, reportButtons: main.querySelectorAll("[data-report]").length, offers: main.querySelectorAll("[data-offer]").length };
}

function createPreview(built, platform, js) {
  const assets = pageAssets();
  const doc = parse(built);
  const main = doc.querySelector("main#main");
  assert(main, "Missing Next.js markup");
  const css = pageStyles(doc, assets);
  makeInert(main, assets);
  const stats = verifyPage(main, platform);
  const hash = createHash("sha256").update(js).digest("base64");
  const csp = [
    "default-src 'none'", "style-src 'unsafe-inline'", "img-src data:", "font-src data:",
    "script-src 'sha256-" + hash + "'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'",
  ].join("; ");
  const title = doc.querySelector("title")?.innerHTML || "PPC Guru";
  const html = [
    "<!doctype html>", "<html " + doc.querySelector("html").rawAttrs + ">",
    '<head><meta charset="UTF-8">',
    '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="robots" content="noindex,nofollow"><meta name="format-detection" content="telephone=no,email=no,address=no">',
    "<title>Offline preview | " + title + "</title>",
    '<style>' + css + '\na[aria-disabled="true"]{cursor:default!important}</style></head>',
    "<body " + doc.querySelector("body").rawAttrs + ">", main.outerHTML,
    '<script type="module">' + js + "</script>", "</body></html>",
  ].join("\n");
  assert.equal(html.match(/<script\b/g)?.length, 1);
  assert(!/gtm-init|googletagmanager\.com|__next_f|type="submit"|\b(?:action|formaction|srcset)=/i.test(html), "Unexpected tracking or submit markup");
  return { html, stats: { ...stats, uniqueAssets: assets.cache.size, bytes: Buffer.byteLength(html) } };
}

function run() {
  const { values } = parseArgs({ options: { out: { type: "string" }, check: { type: "boolean" }, replace: { type: "boolean" } } });
  assert((!!values.out !== !!values.check) && (!values.replace || values.out), "Use --check or --out <folder> [--replace]");
  const js = browserCode(read(path.join(root, "components/landing/search/enhance.ts")));
  const previews = ["google", "meta"].map((platform) => {
    const slug = platform + "-ads-management-canada";
    const built = read(path.join(app, slug + ".html"));
    const result = createPreview(built, platform, js);
    const filename = (platform === "google" ? "Google" : "Meta") + " Ads Preview.html";
    const file = values.out && path.resolve(values.out, filename);
    if (file && existsSync(file)) assert(values.replace, "Preview already exists. Use --replace to update both files.");
    return { slug, file, ...result };
  });
  if (values.out) mkdirSync(values.out, { recursive: true });
  for (const { file, html, stats, slug } of previews) {
    if (file) writeFileSync(file, html, { flag: values.replace ? "w" : "wx" });
    console.log(JSON.stringify({ slug, file: file || "check only", ...stats }));
  }
}

run();
