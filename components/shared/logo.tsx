import Link from "next/link";

/** Official PPC Guru wordmark supplied by the site owner. */
export function Logo({
  variant = "dark",
  size = 38,
  href,
  className,
}: {
  variant?: "dark" | "light";
  wordmark?: boolean;
  size?: number;
  href?: string;
  className?: string;
}) {
  const height = Math.round(size * 0.62);
  const content = (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", flex: "0 0 auto", background: "#080908", padding: "4px 8px", borderRadius: 5 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size official brand asset */}
      <img src="/brand/ppc-guru-master.png" alt="PPC Guru" width={Math.round(height * 2400 / 313)} height={height} decoding="async" loading={variant === "light" ? "lazy" : undefined} fetchPriority={variant === "light" ? "low" : "high"} style={{ display: "block", width: "auto", maxWidth: "min(50vw, 250px)", height, objectFit: "contain" }} />
    </span>
  );
  return href ? <Link href={href} aria-label="PPC Guru — home" className="logo-link" style={{ display: "inline-flex", flex: "0 0 auto" }}>{content}</Link> : content;
}
