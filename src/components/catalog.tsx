"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { CardProduct } from "@/lib/data";
import { ProductCard } from "./product-card";
import { colorCss } from "@/lib/colors";
import { money } from "@/lib/money";

type Sort = "featured" | "low" | "high" | "new" | "sale";

export function Catalog({ products, title, image, initialQ = "", crumbs }: {
  products: CardProduct[]; title: string; image?: string | null; initialQ?: string; crumbs?: { href: string; n: string }[];
}) {
  const ceiling = useMemo(() => {
    const m = Math.max(10000, ...products.map((p) => p.price));
    const step = m > 500000 ? 50000 : m > 100000 ? 10000 : 5000;
    return Math.ceil(m / step) * step;
  }, [products]);
  const [q, setQ] = useState(initialQ);
  const [max, setMax] = useState(ceiling);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>("featured");
  const [open, setOpen] = useState(false);
  const [inStock, setInStock] = useState(false);

  const allSizes = useMemo(() => [...new Set(products.flatMap((p) => p.sizes))], [products]);
  const allColors = useMemo(() => [...new Set(products.flatMap((p) => p.colors))], [products]);

  const list = useMemo(() => {
    const v = q.trim();
    const r = products.filter((p) =>
      (!v || p.name.includes(v) || p.catName.includes(v)) &&
      p.price <= max &&
      (!sizes.length || p.sizes.some((s) => sizes.includes(s))) &&
      (!colors.length || p.colors.some((c) => colors.includes(c))) &&
      (!inStock || p.stock > 0));
    const by: Record<Sort, (a: CardProduct, b: CardProduct) => number> = {
      featured: (a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id,
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      new: (a, b) => b.id - a.id,
      sale: (a, b) => (b.was ? 1 - b.price / b.was : 0) - (a.was ? 1 - a.price / a.was : 0),
    };
    return r.sort(by[sort]);
  }, [products, q, max, sizes, colors, sort, inStock]);

  const tog = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const reset = () => { setQ(""); setMax(ceiling); setSizes([]); setColors([]); setInStock(false); };

  return (
    <section className="band">
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="مسار التنقل">
            {crumbs.map((c, i) => <span key={c.href}>{i > 0 && " / "}<Link href={c.href}>{c.n}</Link></span>)}
          </nav>
        )}
        <div className="sechd">
          <div className="shd">
            {image && <Image className="cimg" src={image} alt="" width={144} height={144} />}
            <div>
              <h1 style={{ fontSize: "clamp(28px,4vw,40px)", margin: 0 }}>{q.trim() ? `نتائج البحث: ${q.trim()}` : title}</h1>
              <span className="mut">{list.length} منتج</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn ghost ftog" onClick={() => setOpen((o) => !o)} aria-expanded={open}>الفلاتر</button>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="ترتيب" style={{ width: "auto" }}>
              <option value="featured">المميزة</option>
              <option value="new">الأحدث</option>
              <option value="low">السعر: من الأقل</option>
              <option value="high">السعر: من الأعلى</option>
              <option value="sale">أكبر خصم</option>
            </select>
          </div>
        </div>
        <div className="shop">
          <aside className={`filt${open ? " open" : ""}`} aria-label="الفلاتر">
            <div>
              <h4>بحث</h4>
              <input className="in" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="اسم المنتج…" aria-label="بحث داخل القائمة" />
            </div>
            <div>
              <h4>السعر حتى: <span>{money(max)}</span></h4>
              <input type="range" min={0} max={ceiling} step={ceiling > 500000 ? 50000 : 1000} value={max} onChange={(e) => setMax(+e.target.value)} aria-label="أعلى سعر" />
            </div>
            {allSizes.length > 0 && (
              <div>
                <h4>المقاس / السعة</h4>
                <div className="chips">{allSizes.map((s) => <button key={s} className={`chip${sizes.includes(s) ? " on" : ""}`} aria-pressed={sizes.includes(s)} onClick={() => tog(sizes, setSizes, s)}>{s}</button>)}</div>
              </div>
            )}
            {allColors.length > 0 && (
              <div>
                <h4>اللون</h4>
                <div className="chips">{allColors.map((c) => <button key={c} className={`sw${colors.includes(c) ? " on" : ""}`} style={{ background: colorCss(c) }} title={c} aria-label={c} aria-pressed={colors.includes(c)} onClick={() => tog(colors, setColors, c)} />)}</div>
              </div>
            )}
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--acc)" }} />
              المتوفر فقط
            </label>
            <button className="btn ghost" onClick={reset}>مسح الفلاتر</button>
          </aside>
          <div>
            {list.length ? (
              <div className="pgrid">{list.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 2} />)}</div>
            ) : (
              <div className="empty"><h3>ما لكينا منتجات تطابق اختيارك</h3><button className="btn acc" onClick={reset}>مسح الفلاتر</button></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
