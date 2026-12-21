"use client";
import { useEffect, useRef } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { changePassword, createCoupon, saveContact, saveProvinces, type FormState } from "../actions";

function Msg({ s }: { s: FormState }) {
  if (!s) return null;
  return s.error ? <p className="alert err" role="alert">{s.error}</p> : s.message ? <p className="alert ok" role="status">{s.message}</p> : null;
}

export function CouponForm() {
  const [s, onSubmit, pending] = useFormAction<FormState>(createCoupon, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (s?.ok) ref.current?.reset(); }, [s]);
  return (
    <form ref={ref} onSubmit={onSubmit} className="card-b form" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", alignItems: "end" }}>
      <div className="full"><Msg s={s} /></div>
      <label>الكود<input className="in" name="code" placeholder="EID20" required dir="ltr" /></label>
      <label>النوع<select name="type"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت د.ع</option></select></label>
      <label>القيمة<input className="in" name="value" type="number" min={1} required dir="ltr" /></label>
      <label>أقل مبلغ للطلب<input className="in" name="minOrder" type="number" min={0} defaultValue={0} dir="ltr" /></label>
      <label>عدد الاستخدامات (اختياري)<input className="in" name="maxUses" type="number" min={1} dir="ltr" /></label>
      <label>ينتهي بتاريخ (اختياري)<input className="in" name="expiresAt" type="date" dir="ltr" /></label>
      <button className="btn acc" disabled={pending}>إضافة الكود</button>
    </form>
  );
}

export function ProvincesForm({ rows }: { rows: { id: number; name: string; shippingFee: number; deliveryDays: string }[] }) {
  const [s, onSubmit, pending] = useFormAction<FormState>(saveProvinces, null);
  return (
    <form onSubmit={onSubmit} className="card-b">
      <Msg s={s} />
      <div className="scroll">
        <table className="vtable">
          <thead><tr><th>المحافظة</th><th>أجور التوصيل (د.ع)</th><th>مدة التوصيل</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td><input name={`fee-${r.id}`} type="number" min={0} step={250} defaultValue={r.shippingFee} dir="ltr" style={{ maxWidth: 140 }} /></td>
                <td><input name={`days-${r.id}`} defaultValue={r.deliveryDays} style={{ maxWidth: 160 }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="btn acc" style={{ marginTop: 12 }} disabled={pending}>حفظ</button>
    </form>
  );
}

export function ContactForm({ phone }: { phone: string }) {
  const [s, onSubmit, pending] = useFormAction<FormState>(saveContact, null);
  return (
    <form onSubmit={onSubmit} className="card-b form" style={{ gridTemplateColumns: "minmax(0,1fr)", maxWidth: 420 }}>
      <Msg s={s} />
      <label>رقم الواتساب (اتركه فارغ حتى تشيله)
        <input className="in" name="whatsapp" type="tel" inputMode="tel" defaultValue={phone} placeholder="07XXXXXXXXX" dir="ltr" autoComplete="off" />
      </label>
      <button className="btn acc" disabled={pending}>حفظ الرقم</button>
    </form>
  );
}

export function PasswordForm() {
  const [s, onSubmit, pending] = useFormAction<FormState>(changePassword, null);
  return (
    <form onSubmit={onSubmit} className="card-b form" style={{ gridTemplateColumns: "minmax(0,1fr)", maxWidth: 420 }}>
      <Msg s={s} />
      <label>كلمة السر الحالية<input className="in" name="current" type="password" autoComplete="current-password" required dir="ltr" /></label>
      <label>كلمة السر الجديدة (10 أحرف على الأقل)<input className="in" name="next" type="password" autoComplete="new-password" minLength={10} required dir="ltr" /></label>
      <label>تأكيد كلمة السر<input className="in" name="confirm" type="password" autoComplete="new-password" required dir="ltr" /></label>
      <button className="btn acc" disabled={pending}>تغيير كلمة السر</button>
    </form>
  );
}
