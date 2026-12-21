"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { checkCoupon, placeOrder } from "@/app/actions";
import { useCart } from "./cart-provider";
import { Steps, useQuotedCart } from "./cart-view";
import { money } from "@/lib/money";
import { SITE } from "@/lib/site";
import { trackPurchase } from "@/lib/track";

type Prov = { name: string; shippingFee: number; deliveryDays: string };
const DRAFT = "zf-checkout";

export function CheckoutView({ provinces }: { provinces: Prov[] }) {
  const { lines, ready, clear } = useCart();
  const { problems } = useQuotedCart();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [f, setF] = useState({ name: "", phone: "", province: "", area: "", address: "", notes: "", payment: "cod" as "cod" | "zaincash" });
  const [code, setCode] = useState("");
  const [cpn, setCpn] = useState<{ code: string; discount: number; msg: string } | null>(null);
  const [cpnMsg, setCpnMsg] = useState("");
  const [err, setErr] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT) || "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setF((cur) => ({ ...cur, ...d }));
    } catch {}
  }, []);
  useEffect(() => {
    const { name, phone, province, area, address } = f;
    localStorage.setItem(DRAFT, JSON.stringify({ name, phone, province, area, address }));
  }, [f]);

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const prov = provinces.find((p) => p.name === f.province);
  const shipping = !prov ? 0 : subtotal >= SITE.freeShippingOver ? 0 : prov.shippingFee;
  const discount = cpn?.discount ?? 0;
  const total = subtotal - discount + shipping;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setF((cur) => ({ ...cur, [k]: e.target.value }));
    setFields((x) => ({ ...x, [k]: "" }));
  };
  const payload = () => lines.map((l) => ({ variantId: l.variantId, qty: l.qty }));

  useEffect(() => {
    if (!cpn) return;
    checkCoupon(cpn.code, payload()).then((r) => {
      if (!r.ok) { setCpn(null); setCpnMsg(r.message); } else if (r.discount !== cpn.discount) setCpn({ ...cpn, discount: r.discount });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  if (!ready) return <div className="loading-box">جاري التحميل…</div>;
  if (!lines.length && !done) {
    return <div className="empty" style={{ maxWidth: 560, margin: "auto" }}><h2>سلتك فارغة</h2><Link className="btn acc" href="/shop">تسوق الآن</Link></div>;
  }

  const applyCoupon = async () => {
    setCpnMsg("");
    const r = await checkCoupon(code, payload());
    if (r.ok) { setCpn({ code: code.trim().toUpperCase(), discount: r.discount, msg: r.message }); setCpnMsg(`✓ ${r.message}`); }
    else { setCpn(null); setCpnMsg(r.message); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    start(async () => {
      const fd = new FormData(e.target as HTMLFormElement);
      const r = await placeOrder({ ...f, coupon: cpn?.code ?? "", website: String(fd.get("website") || ""), lines: payload() });
      if (r.ok) {
        setDone(true);
        trackPurchase({ number: r.number, total: r.total });
        localStorage.removeItem(DRAFT);
        router.push(`/order/${r.number}?t=${r.token}`);
        clear();
      } else {
        setErr(r.error);
        setFields(r.fields ?? {});
        if (r.refresh) router.refresh();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  const fe = (k: string) => fields[k] ? <span className="field-err">{fields[k]}</span> : null;

  return (
    <>
      <Steps at={2} />
      <form className="cart" onSubmit={submit} noValidate>
        <div>
          <h1 style={{ fontSize: "clamp(28px,4vw,40px)" }}>معلومات التوصيل</h1>
          {err && <p className="alert err" role="alert">{err}</p>}
          <div className="form">
            <label>الاسم الكامل<input className="in" name="name" value={f.name} onChange={set("name")} autoComplete="name" required aria-invalid={!!fields.name} />{fe("name")}</label>
            <label>رقم الهاتف (واتساب)<input className="in" name="phone" value={f.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="07XXXXXXXXX" dir="ltr" style={{ textAlign: "right" }} required aria-invalid={!!fields.phone} />{fe("phone")}</label>
            <label>المحافظة
              <select name="province" value={f.province} onChange={set("province")} required aria-invalid={!!fields.province}>
                <option value="">اختر المحافظة</option>
                {provinces.map((p) => <option key={p.name} value={p.name}>{p.name} — {money(p.shippingFee)}</option>)}
              </select>{fe("province")}
            </label>
            <label>المنطقة / الحي<input className="in" name="area" value={f.area} onChange={set("area")} required aria-invalid={!!fields.area} />{fe("area")}</label>
            <label className="full">أقرب نقطة دالة<input className="in" name="address" value={f.address} onChange={set("address")} placeholder="مثلاً: قرب جامع … / شارع …" required aria-invalid={!!fields.address} />{fe("address")}</label>
            <label className="full">ملاحظات (اختياري)<textarea className="in" name="notes" rows={2} value={f.notes} onChange={set("notes")} /></label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1 }} />
          </div>
          <h2 style={{ fontSize: 26, marginTop: 24 }}>طريقة الدفع</h2>
          <div className="pay form">
            <label className="full"><input type="radio" name="payment" value="cod" checked={f.payment === "cod"} onChange={set("payment")} /><span><b>الدفع عند الاستلام</b><br /><span className="mut" style={{ fontSize: 14 }}>تدفع نقداً للمندوب بعد ما تفحص المنتج</span></span></label>
            <label className="full"><input type="radio" name="payment" value="zaincash" checked={f.payment === "zaincash"} onChange={set("payment")} /><span><b>زين كاش</b><br /><span className="mut" style={{ fontSize: 14 }}>نرسلك رقم المحفظة على واتساب بعد تأكيد الطلب</span></span></label>
          </div>
        </div>
        <aside className="sum">
          <h2 style={{ fontSize: 26 }}>طلبك</h2>
          {lines.map((l) => (
            <div key={l.variantId} style={{ display: "grid", gridTemplateColumns: "48px minmax(0,1fr) auto", gap: 10, alignItems: "center", padding: "6px 0" }}>
              <Image src={l.image} alt="" width={48} height={60} style={{ borderRadius: 8, objectFit: "cover" }} />
              <span style={{ fontSize: 14 }}>{l.name} × {l.qty}{l.label && <span className="mut"> — {l.label}</span>}{problems[l.variantId] && <span className="field-err"> ({problems[l.variantId]})</span>}</span>
              <b style={{ fontSize: 14 }}>{money(l.price * l.qty)}</b>
            </div>
          ))}
          <div className="coupon">
            <input className="in" value={code} onChange={(e) => setCode(e.target.value)} placeholder="كود الخصم" aria-label="كود الخصم" dir="ltr" style={{ textAlign: "right" }} />
            <button type="button" className="btn ghost" onClick={applyCoupon} disabled={!code.trim()}>تطبيق</button>
          </div>
          {(cpnMsg || fields.coupon) && <p className={cpn ? "" : "field-err"} style={{ margin: "0 0 8px", color: cpn ? "var(--ok)" : undefined, fontWeight: 600 }}>{fields.coupon || cpnMsg}</p>}
          <div className="r"><span>المجموع</span><b>{money(subtotal)}</b></div>
          {discount > 0 && <div className="r"><span>الخصم ({cpn?.code})</span><b>−{money(discount)}</b></div>}
          <div className="r"><span>التوصيل{prov ? ` إلى ${prov.name}` : ""}</span><b>{!prov ? "اختر المحافظة" : shipping ? money(shipping) : "مجاني"}</b></div>
          {prov && <div className="r mut" style={{ fontSize: 14 }}><span>مدة التوصيل</span><span>{prov.deliveryDays}</span></div>}
          <div className="r tot"><span>الإجمالي</span><span>{money(total)}</span></div>
          <button className="btn acc" style={{ width: "100%", marginTop: 12 }} disabled={pending || Object.keys(problems).length > 0}>{pending ? "جاري إرسال الطلب…" : "تأكيد الطلب"}</button>
          <p className="mut" style={{ fontSize: 13, textAlign: "center" }}>بالضغط على تأكيد الطلب توافق على <Link href="/returns">سياسة الإرجاع</Link> و<Link href="/privacy">الخصوصية</Link>.</p>
        </aside>
      </form>
    </>
  );
}
