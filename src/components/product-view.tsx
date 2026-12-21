"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ProductDetail } from "@/lib/data";
import { money } from "@/lib/money";
import { colorCss } from "@/lib/colors";
import { SITE, waLink } from "@/lib/site";
import { useCart } from "./cart-provider";
import { CashIcon, ReturnIcon, TruckIcon } from "./icons";
import { trackAddToCart, trackViewItem } from "@/lib/track";

const SHOE_EU = ["36", "37", "38", "39", "40", "41", "42", "43", "44"];
const SHOE_CM = ["23", "23.5", "24", "25", "25.5", "26", "27", "27.5", "28.5"];

export function ProductView({ p, wa }: { p: ProductDetail; wa: string }) {
  const { add, toast, wish, toggleWish, pushRecent } = useCart();
  const [img, setImg] = useState(0);
  const [color, setColor] = useState(p.colors[0] ?? "");
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : p.sizes.length ? null : "");
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    pushRecent(p.id);
    trackViewItem({ id: p.id, name: p.name, price: p.price });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);

  const label = p.optionLabel || "المقاس";
  const find = (c: string, s: string | null) => p.variants.find((v) => v.color === c && (s === null ? true : v.size === s));
  const variant = size === null ? undefined : find(color, size);
  const price = variant?.price ?? p.price;
  const fromPrice = !variant && p.maxPrice > p.price;
  const stock = variant ? variant.stock : p.variants.filter((v) => v.color === color).reduce((s, v) => s + v.stock, 0);
  const sizeStock = (s: string) => find(color, s)?.stock ?? 0;
  const liked = wish.includes(p.id);
  const pct = p.was && p.was > price ? Math.round((1 - price / p.was) * 100) : 0;
  const isShoe = p.type === "sneaker" && p.sizes.some((s) => +s >= 35);

  const stockText = useMemo(() => {
    if (stock === 0) return <span className="stock" style={{ color: "var(--mut)" }}>نفدت الكمية{variant ? " لهذا الاختيار" : ""}</span>;
    if (stock <= 3) return <span className="stock lo">باقي {stock} قطع فقط — اطلب بسرعة</span>;
    return <span className="stock ok">متوفر</span>;
  }, [stock, variant]);

  const addToCart = () => {
    if (!variant) { setErr(`اختر ${label} أولاً`); document.getElementById("perr")?.scrollIntoView({ block: "center", behavior: "smooth" }); return false; }
    if (variant.stock < qty) { setErr(variant.stock ? `المتوفر ${variant.stock} فقط` : "نفدت الكمية لهذا الاختيار"); return false; }
    add({ variantId: variant.id, productId: p.id, qty, name: p.name, image: p.images[0]?.url ?? p.image, price: variant.price, label: [variant.color, variant.size].filter(Boolean).join(" · ") });
    trackAddToCart({ id: p.id, name: p.name, price: variant.price, qty });
    toast("انضاف للسلة ✓");
    setErr("");
    return true;
  };

  const waText = `السلام عليكم، أريد أطلب:\n${p.name}${color ? `\nاللون: ${color}` : ""}${size ? `\n${label}: ${size}` : ""}\nالكمية: ${qty}\nالسعر: ${money(price * qty)}\n${SITE.url}/p/${p.id}`;
  const images = p.images.length ? p.images : [{ url: p.image, alt: p.name }];

  return (
    <>
      <div className="pd">
        <div className="gal">
          <div className={`zoom${zoom ? " z" : ""}`}
            onMouseEnter={() => setZoom(true)} onMouseLeave={() => setZoom(false)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
              e.currentTarget.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
            }}>
            <Image src={images[img].url} alt={images[img].alt || p.name} width={600} height={750} priority sizes="(max-width:760px) 100vw, 50vw" />
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((im, i) => (
                <button key={im.url} className={i === img ? "on" : undefined} onClick={() => setImg(i)} aria-label={`صورة ${i + 1}`}>
                  <Image src={im.url} alt="" width={78} height={98} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <nav className="crumbs" aria-label="مسار التنقل"><Link href="/">الرئيسية</Link> / <Link href={`/c/${p.catSlug}`}>{p.catName}</Link> / {p.name}</nav>
          <h1 style={{ fontSize: "clamp(28px,3.6vw,40px)" }}>{p.name}</h1>
          <div className="price" style={{ fontSize: 26 }}>
            {fromPrice ? "من " : ""}{money(price)}{p.was ? <s>{money(p.was)}</s> : null}
            {pct > 0 && <span className="st" style={{ marginInlineStart: 10, background: "var(--acc)", color: "#fff" }}>وفّر {pct}%</span>}
          </div>
          <p style={{ margin: "6px 0 14px" }}>{stockText}</p>

          {p.colors.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h4 style={{ margin: "0 0 8px" }}>اللون: <span className="mut">{color}</span></h4>
              <div className="chips">
                {p.colors.map((c) => {
                  const cs = p.variants.filter((v) => v.color === c).reduce((s, v) => s + v.stock, 0);
                  return <button key={c} className={`sw${c === color ? " on" : ""}${cs === 0 ? " out" : ""}`} style={{ background: colorCss(c) }} title={c} aria-label={c} aria-pressed={c === color}
                    onClick={() => { setColor(c); setErr(""); }} />;
                })}
              </div>
            </div>
          )}
          {p.sizes.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <h4 style={{ margin: "0 0 8px" }}>{label}</h4>
              <div className="chips">
                {p.sizes.map((s) => {
                  const out = sizeStock(s) === 0;
                  return <button key={s} className={`chip${s === size ? " on" : ""}${out ? " out" : ""}`} disabled={out} aria-pressed={s === size}
                    onClick={() => { setSize(s); setErr(""); }}>{s}</button>;
                })}
              </div>
            </div>
          )}
          <p id="perr" className="err" role="alert" style={{ minHeight: 20, margin: "4px 0" }}>{err}</p>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <strong>الكمية</strong>
            <div className="qty">
              <button onClick={() => setQty((q) => Math.min(q + 1, Math.max(1, variant?.stock ?? 99)))} aria-label="زيادة">+</button>
              <span aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="نقصان">−</button>
            </div>
          </div>

          <div className="buy">
            <button className="btn acc" disabled={stock === 0} onClick={addToCart}>أضف إلى السلة</button>
            {wa && <a className="btn wa" href={waLink(wa, waText)} target="_blank" rel="noopener"
              onClick={(e) => { if (p.sizes.length && !variant) { e.preventDefault(); setErr(`اختر ${label} أولاً`); } }}>اطلب عبر واتساب</a>}
          </div>
          <button className="btn ghost" style={{ width: "100%" }} aria-pressed={liked} onClick={() => { toggleWish(p.id); toast(liked ? "انشال من المفضلة" : "انضاف للمفضلة ♥"); }}>
            {liked ? "♥ في المفضلة" : "♡ أضف إلى المفضلة"}
          </button>
          <ul className="ptrust">
            <li><CashIcon />الدفع نقداً عند الاستلام، وتفحص المنتج قبل الدفع</li>
            <li><TruckIcon />توصيل لكل المحافظات خلال 1–3 أيام</li>
            <li><ReturnIcon />تبديل أو إرجاع خلال 7 أيام</li>
          </ul>
          <details open><summary>الوصف</summary><p style={{ whiteSpace: "pre-line" }}>{p.description}</p></details>
          {isShoe && (
            <details>
              <summary>دليل مقاسات الأحذية</summary>
              <div className="scroll">
                <table>
                  <tbody>
                    <tr><th>المقاس الأوروبي</th>{SHOE_EU.map((x) => <th key={x}>{x}</th>)}</tr>
                    <tr><td>طول القدم (سم)</td>{SHOE_CM.map((x) => <td key={x}>{x}</td>)}</tr>
                  </tbody>
                </table>
              </div>
              <p className="mut" style={{ fontSize: 14 }}>قيس قدمك من الكعب لأطول إصبع واختر المقاس الأقرب. القياسات تقريبية.</p>
            </details>
          )}
          <details>
            <summary>التوصيل والإرجاع</summary>
            <p>بغداد خلال 1–2 يوم، وباقي المحافظات خلال 2–3 أيام. التوصيل مجاني للطلبات فوق {money(SITE.freeShippingOver)}. تكدر تبدل أو ترجع المنتج خلال 7 أيام إذا بحالته الأصلية. <Link href="/returns">سياسة الإرجاع</Link></p>
          </details>
        </div>
      </div>
      <div className="sbar">
        <div><b>{fromPrice ? "من " : ""}{money(price)}</b><small>{p.name}</small></div>
        <button className="btn acc" disabled={stock === 0} onClick={addToCart}>أضف إلى السلة</button>
      </div>
    </>
  );
}
