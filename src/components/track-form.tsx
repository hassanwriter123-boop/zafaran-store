"use client";
import { useFormAction } from "@/lib/use-form-action";
import { trackOrder, type TrackResult } from "@/app/actions";
import { money } from "@/lib/money";
import { STATUS_LABEL } from "@/lib/site";

const FLOW = ["pending", "confirmed", "shipped", "delivered"];

export function TrackForm() {
  const [state, onSubmit, pending] = useFormAction<TrackResult | null>(trackOrder, null);
  return (
    <>
      <form onSubmit={onSubmit} className="form" style={{ maxWidth: 560 }}>
        <label>رقم الطلب<input className="in" name="number" placeholder="ZF-10001" dir="ltr" style={{ textAlign: "right" }} required /></label>
        <label>رقم الهاتف<input className="in" name="phone" inputMode="tel" placeholder="07XXXXXXXXX" dir="ltr" style={{ textAlign: "right" }} required /></label>
        <button className="btn acc full" disabled={pending}>{pending ? "جاري البحث…" : "تتبع الطلب"}</button>
      </form>
      {state && !state.ok && <p className="alert err" role="alert" style={{ maxWidth: 560, marginTop: 16 }}>{state.error}</p>}
      {state?.ok && state.order.map((o) => {
        const step = FLOW.indexOf(o.status);
        return (
          <div key={o.number} className="card-b" style={{ maxWidth: 640, marginTop: 20 }}>
            <h2 style={{ fontSize: 26 }}>طلب <span dir="ltr">{o.number}</span> <span className={`st ${o.status}`}>{STATUS_LABEL[o.status]}</span></h2>
            {step >= 0 && (
              <div className="steps" style={{ margin: "10px 0" }}>
                {FLOW.map((s, i) => <span key={s} className={i <= step ? "on" : undefined}>{STATUS_LABEL[s]}</span>)}
              </div>
            )}
            {o.items.map((i, k) => <div key={k} className="sum r" style={{ background: "none", padding: "4px 0", position: "static" }}><span>{i.name}{i.label && ` — ${i.label}`} × {i.qty}</span><b>{money(i.unitPrice * i.qty)}</b></div>)}
            <p style={{ fontWeight: 800 }}>الإجمالي: {money(o.total)} · {o.province}</p>
          </div>
        );
      })}
    </>
  );
}
