/** Shared by the real site and the offline preview. Never sends form or analytics data. */
export function enhanceSearchPage(root: HTMLElement) {
  const ctrl = new AbortController();
  const { signal } = ctrl;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const modal = root.querySelector<HTMLDialogElement>("[data-lightbox]")!;
  const full = modal.querySelector<HTMLImageElement>("[data-full]")!;
  const container = modal.querySelector<HTMLElement>("[data-zoom-view]")!;
  const zoom = modal.querySelector<HTMLButtonElement>("[data-zoom]")!;
  const items = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-gallery="0"] [data-report]'));
  let index = 0;

  function magnify(on: boolean) {
    zoom.setAttribute("aria-pressed", String(on));
    zoom.setAttribute("aria-label", on ? "Zoom out" : "Zoom in");
    container.toggleAttribute("data-magnified", on);
    container.scrollTo(0, 0);
  }
  function inspect(next: number) {
    index = (next + items.length) % items.length;
    const card = items[index];
    const shot = card.querySelector("img")!;
    modal.querySelector("[data-report-name]")!.textContent = card.dataset.title!;
    modal.querySelector("[data-position]")!.textContent = (index + 1) + " / " + items.length;
    full.src = shot.currentSrc || shot.src;
    full.alt = shot.alt;
    full.width = shot.width;
    full.height = shot.height;
    magnify(false);
    if (!modal.open) modal.showModal();
  }

  root.addEventListener("click", e => {
    const target = (e.target as Element).closest<HTMLElement>("button");
    if (target?.hasAttribute("data-view-report")) inspect(Number(target.dataset.viewReport));
    if (target?.hasAttribute("data-report")) inspect(Number(target.dataset.report));
    if (target?.hasAttribute("data-close")) modal.close();
    if (target?.hasAttribute("data-shift")) inspect(index + Number(target.dataset.shift));
    if (target === zoom || e.target === full) magnify(!container.hasAttribute("data-magnified"));
    if (e.target === modal) {
      const rect = modal.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
    }
  }, { signal });
  modal.addEventListener("keydown", e => {
    if (container.hasAttribute("data-magnified")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      inspect(index + (e.key === "ArrowRight" ? 1 : -1));
    }
  }, { signal });

  const cleanups: Array<() => void> = [];
  root.querySelectorAll<HTMLElement>("[data-belt]").forEach(belt => {
    const view = belt.querySelector<HTMLElement>("[data-viewport]")!;
    const group = belt.querySelector<HTMLElement>("[data-reel]")!.firstElementChild as HTMLElement;
    const pause = belt.querySelector<HTMLButtonElement>("[data-pause]")!;
    const gallery = belt.dataset.belt === "reports";
    let width = 0, stride = 0, position = 0, last = 0, frame = 0, until = 0;
    let paused = motion.matches, hover = false, touch = false, keyboard = false, visible = false;
    function measure() {
      const old = width;
      width = group.getBoundingClientRect().width;
      stride = width / group.childElementCount;
      position = old ? position * width / old : 0;
      view.scrollLeft = position;
    }
    function status() {
      pause.setAttribute("aria-label", (paused ? "Play " : "Pause ") + pause.dataset.pause);
      pause.toggleAttribute("data-still", paused);
    }
    function step(now: number) {
      if (!visible || document.hidden) { frame = 0; return; }
      const dt = Math.min(now - last, 50);
      last = now;
      if (width && !paused && !touch && !hover && !keyboard && now > until && !root.querySelector("dialog[open]")) {
        // Moving the viewport backwards moves the artwork left to right.
        position = (position + width - dt * (gallery ? .031 : .042)) % width;
        view.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    }
    function start() {
      if (visible && !frame && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    const resize = new ResizeObserver(measure);
    measure();
    status();
    observer.observe(belt);
    resize.observe(group);
    document.addEventListener("visibilitychange", start, { signal });
    motion.addEventListener("change", () => { paused = motion.matches; status(); }, { signal });
    pause.addEventListener("click", () => {
      paused = !paused;
      until = 0;
      status();
    }, { signal });
    view.addEventListener("pointerenter", e => { hover = e.pointerType === "mouse"; }, { signal });
    view.addEventListener("pointerleave", () => { hover = false; }, { signal });
    view.addEventListener("pointerdown", () => { touch = true; }, { signal });
    const release = () => {
      if (!touch) return;
      touch = false;
      position = view.scrollLeft;
      until = performance.now() + 2500;
    };
    window.addEventListener("pointerup", release, { signal });
    window.addEventListener("pointercancel", release, { signal });
    view.addEventListener("scroll", () => {
      if (Math.abs(view.scrollLeft - position) > 1) {
        position = view.scrollLeft;
        until = performance.now() + 2500;
      }
    }, { passive: true, signal });
    view.addEventListener("focusin", e => {
      const item = e.target as HTMLElement;
      if (item.matches(":focus-visible")) {
        keyboard = true;
        if (item.dataset.report) {
          position = Number(item.dataset.report) * stride;
          view.scrollLeft = position;
        }
      }
    }, { signal });
    view.addEventListener("focusout", () => { keyboard = false; }, { signal });
    belt.querySelectorAll<HTMLButtonElement>("[data-step]").forEach(btn => btn.addEventListener("click", () => {
      until = performance.now() + 4000;
      if (!stride) return;
      position = ((Math.round(view.scrollLeft / stride) + Number(btn.dataset.step)) * stride + width) % width;
      view.scrollLeft = position;
    }, { signal }));
    cleanups.push(() => { observer.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); });
  });
  return () => { ctrl.abort(); cleanups.forEach(stop => stop()); };
}
