"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { quoteCart } from "@/app/actions";
import { useCart } from "./cart-provider";
import { money } from "@/lib/money";
import { SITE } from "@/lib/site";

type Prov = { name: string; shippingFee: number };

export function Steps({ at }: { at: 1 | 2 | 3 }) {
  return (
    <div className="steps" aria-label="مراحل الطلب">
      {["السلة", "معلومات التوصيل", "تأكيد"].map((s, i) => <span key={s} className={i + 1 === at ? "on" : undefined} aria-current={i + 1 === at ? "step" : undefined}>{i + 1} {s}</span>)}
    </div>
  );
}

export function useQuotedCart() {
  const { lines, ready, replace } = useCart();
  const [problems, setProblems] = useState<Record<number, string>>({});
  const key = lines.map((l) => `${l.variantId}:${l.qty}`).join(",");
  useEffect(() => {
    if (!ready) return;
    if (!lines.length) return;
    let live = true;
    quoteCart(lines.map((l) => ({ variantId: l.variantId, qty: l.qty }))).then((r) => {
      if (!live) return;
      const pr: Record<number, string> = {};
      let changed = false;
      const next = lines.map((l) => {
        const it = r.items.find((i) => i.variantId === l.variantId);
        if (!it) return l;
        if (!it.ok && it.problem) pr[l.variantId] = it.problem;
        if (it.price !== l.price || it.name !== l.name || it.image !== l.image) { changed = true; return { ...l, price: it.price, name: it.name, image: it.image, label: it.label }; }
        return l;
      });
      setProblems(pr);
      if (changed) replace(next);
    }).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);
  return { problems };
}

export function CartView({ provinces }: { provinces: Prov[] }) {
  const { lines, ready, setQty, remove } = useCart();
  const { problems } = useQuotedCart();
  const [prov, setProv] = useState(provinces[0]?.name ?? "");
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const fee = provinces.find((p) => p.name === prov)?.shippingFee ?? 0;
  const shipping = subtotal >= SITE.freeShippingOver ? 0 : fee;
  const hasProblem = Object.keys(problems).length > 0;

  if (!ready) return <div className="loading-box">جاري تحميل السلة…</div>;
  if (!lines.length) {
    return (
      <div className="empty" style={{ maxWidth: 560, margin: "auto" }}>
        <h1 style={{ fontSize: "clamp(28px,4vw,40px)" }}>سلتك فارغة</h1>
        <p className="mut">تصفح المنتجات وأضف اللي يعجبك.</p>
        <Link className="btn acc" href="/shop">تسوق الآن</Link>
      </div>
    );
  }
  return (
    <>
      <Steps at={1} />
      <div className="cart">
        <div>
          <h1 style={{ fontSize: "clamp(28px,4vw,40px)" }}>السلة</h1>
          {lines.map((l) => (
            <div className="line" key={l.variantId}>
              <Link href={`/p/${l.productId}`} className="im"><Image src={l.image} alt="" width={90} height={112} /></Link>
              <div>
                <Link href={`/p/${l.productId}`} style={{ fontWeight: 700, textDecoration: "none" }}>{l.name}</Link>
                {l.label && <div className="mut" style={{ fontSize: 14 }}>{l.label}</div>}
                {problems[l.variantId] && <div className="field-err">{problems[l.variantId]}</div>}
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
                  <div className="qty">
                    <button onClick={() => setQty(l.variantId, l.qty + 1)} aria-label="زيادة">+</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.variantId, l.qty - 1)} aria-label="نقصان">−</button>
                  </div>
                  <button className="rm" onClick={() => remove(l.variantId)}>حذف</button>
                </div>
              </div>
              <b>{money(l.price * l.qty)}</b>
            </div>
          ))}
        </div>
        <aside className="sum">
          <h2 style={{ fontSize: 26 }}>ملخص الطلب</h2>
          <label style={{ display: "grid", gap: 6, fontWeight: 600, margin: "8px 0" }}>
            المحافظة (لحساب التوصيل)
            <select value={prov} onChange={(e) => setProv(e.target.value)}>
              {provinces.map((p) => <option key={p.name}>{p.name}</option>)}
            </select>
          </label>
          <div className="r"><span>المجموع</span><b>{money(subtotal)}</b></div>
          <div className="r"><span>التوصيل إلى {prov}</span><b>{shipping ? money(shipping) : "مجاني"}</b></div>
          {subtotal < SITE.freeShippingOver && <p className="note">باقيلك {money(SITE.freeShippingOver - subtotal)} وتحصل توصيل مجاني 🚚</p>}
          <div className="r tot"><span>الإجمالي</span><span>{money(subtotal + shipping)}</span></div>
          {hasProblem && <p className="field-err">عدّل أو احذف المنتجات المؤشرة قبل المتابعة.</p>}
          <Link className="btn acc" href={hasProblem ? "#" : "/checkout"} aria-disabled={hasProblem} style={{ width: "100%", marginTop: 10, opacity: hasProblem ? 0.5 : 1, pointerEvents: hasProblem ? "none" : undefined }}>إتمام الطلب</Link>
          <p className="mut" style={{ fontSize: 14, textAlign: "center" }}>بدون تسجيل — الطلب كضيف متاح. كود الخصم تكتبه بالخطوة الجاية.</p>
        </aside>
      </div>
    </>
  );
}
