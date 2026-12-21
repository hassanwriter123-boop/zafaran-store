import Link from "next/link";

export function PageShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="band"><div className="wrap" style={{ maxWidth: 860 }}>
      <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link> / {title}</nav>
      <h1 style={{ fontSize: "clamp(30px,4vw,44px)" }}>{title}</h1>
      <div className="prose-ar">{children}</div>
    </div></section>
  );
}
