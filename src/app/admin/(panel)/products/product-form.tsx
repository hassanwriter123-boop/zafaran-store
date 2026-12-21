"use client";
import Image from "next/image";
import { useState } from "react";
import { useFormAction } from "@/lib/use-form-action";
import { saveProduct, type FormState } from "../../actions";
import { money } from "@/lib/money";

type V = { id?: number; color: string; size: string; price: number | null; stock: number; key: string };
type Props = {
  cats: { id: number; name: string }[];
  product?: {
    id: number; name: string; description: string; categoryId: number; type: string; price: number; comparePrice: number | null;
    optionLabel: string | null; featured: boolean; active: boolean;
    images: { id: number; url: string }[]; variants: { id: number; color: string; size: string; price: number | null; stock: number }[];
  };
};
const TYPES: [string, string][] = [["general", "عام"], ["sneaker", "حذاء"], ["tee", "تيشيرت"], ["hoodie", "هودي"], ["jacket", "جاكيت"], ["pants", "بنطلون"], ["dress", "فستان"], ["cap", "كاب"], ["bag", "حقيبة"], ["perfume", "عطر"], ["phone", "موبايل"], ["kid", "أطفال"]];
let n = 0;
const k = () => `k${++n}`;

export function ProductForm({ cats, product: p }: Props) {
  const [state, onSubmit, pending] = useFormAction<FormState>(saveProduct, null);
  const [vs, setVs] = useState<V[]>(() => p?.variants.map((v) => ({ ...v, key: k() })) ?? [{ color: "", size: "", price: null, stock: 0, key: k() }]);
  const [imgs, setImgs] = useState(p?.images ?? []);
  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  const [gen, setGen] = useState(1);
  const [previews, setPreviews] = useState<string[]>([]);

  const upd = (key: string, patch: Partial<V>) => setVs((cur) => cur.map((v) => (v.key === key ? { ...v, ...patch } : v)));
  const generate = () => {
    const cs = colors.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
    const ss = sizes.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
    const combos = (cs.length ? cs : [""]).flatMap((c) => (ss.length ? ss : [""]).map((s) => ({ c, s })));
    setVs((cur) => {
      const out = [...cur.filter((v) => v.id || v.color || v.size || v.stock)];
      for (const { c, s } of combos) if (!out.some((v) => v.color === c && v.size === s)) out.push({ color: c, size: s, price: null, stock: gen, key: k() });
      return out.length ? out : cur;
    });
  };

  return (
    <form onSubmit={onSubmit} encType="multipart/form-data">
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(vs.map((v) => ({ id: v.id, color: v.color, size: v.size, stock: v.stock, price: v.price || null })))} />
      <input type="hidden" name="keepImages" value={JSON.stringify(imgs.map((i) => i.id))} />
      {state?.error && <p className="alert err" role="alert">{state.error}</p>}
      {state?.ok && <p className="alert ok" role="status">{state.message}</p>}
      <div className="grid2">
        <div className="card-b form">
          <label className="full">اسم المنتج<input className="in" name="name" defaultValue={p?.name} required /></label>
          <label>القسم
            <select name="categoryId" defaultValue={p?.categoryId ?? ""} required>
              <option value="">اختر</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>النوع
            <select name="type" defaultValue={p?.type ?? "general"}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label>السعر (د.ع)<input className="in" name="price" type="number" min={0} step={250} defaultValue={p?.price} required dir="ltr" /></label>
          <label>السعر قبل الخصم (اختياري)<input className="in" name="comparePrice" type="number" min={0} step={250} defaultValue={p?.comparePrice ?? ""} dir="ltr" /></label>
          <label>اسم الخيار (مثلاً: المقاس، السعة، الحجم)<input className="in" name="optionLabel" defaultValue={p?.optionLabel ?? ""} placeholder="المقاس" /></label>
          <div style={{ display: "flex", gap: 18, alignItems: "end" }}>
            <label style={{ flexDirection: "row", alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> ظاهر بالمتجر</label>
            <label style={{ flexDirection: "row", alignItems: "center" }}><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} /> مميز (يطلع بالرئيسية)</label>
          </div>
          <label className="full">الوصف<textarea className="in" name="description" rows={5} defaultValue={p?.description} /></label>
        </div>
        <div className="card-b">
          <h2 style={{ fontSize: 22 }}>الصور</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
            {imgs.map((im, i) => (
              <div key={im.id} style={{ position: "relative" }}>
                <Image src={im.url} alt="" width={96} height={120} style={{ borderRadius: 12, objectFit: "cover", border: i === 0 ? "3px solid var(--gold)" : "1px solid var(--line)" }} />
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  {i > 0 && <button type="button" className="chip" style={{ minHeight: 30, fontSize: 12 }} onClick={() => setImgs((cur) => [im, ...cur.filter((x) => x.id !== im.id)])}>رئيسية</button>}
                  <button type="button" className="chip" style={{ minHeight: 30, fontSize: 12 }} onClick={() => setImgs((cur) => cur.filter((x) => x.id !== im.id))} aria-label="حذف الصورة">حذف</button>
                </div>
              </div>
            ))}
            {previews.map((u) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt="" width={96} height={120} style={{ borderRadius: 12, objectFit: "cover", border: "2px dashed var(--acc)" }} />
            ))}
          </div>
          <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>إضافة صور (JPG / PNG / WEBP، حتى 5 ميغا للصورة)
            <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple
              onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))} />
          </label>
          <p className="mut" style={{ fontSize: 13 }}>الصورة ذات الإطار الذهبي هي الرئيسية. الأفضل خلفية بيضاء ومقاس عمودي 4:5.</p>
        </div>
      </div>

      <div className="card-b" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 22 }}>الخيارات والمخزون</h2>
        <p className="mut" style={{ fontSize: 14 }}>كل سطر = لون + مقاس بكمية خاصة. اترك سعر الخيار فارغ حتى يستخدم سعر المنتج.</p>
        <div className="form" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", alignItems: "end", marginBottom: 12 }}>
          <label>ألوان (افصل بفاصلة)<input className="in" value={colors} onChange={(e) => setColors(e.target.value)} placeholder="أسود، أبيض" /></label>
          <label>مقاسات (افصل بفاصلة)<input className="in" value={sizes} onChange={(e) => setSizes(e.target.value)} placeholder="40، 41، 42" /></label>
          <label>الكمية لكل خيار<input className="in" type="number" min={0} value={gen} onChange={(e) => setGen(+e.target.value)} /></label>
          <button type="button" className="btn ghost" onClick={generate}>توليد الخيارات</button>
        </div>
        <div className="scroll">
          <table className="vtable">
            <thead><tr><th>اللون</th><th>المقاس</th><th>سعر خاص (اختياري)</th><th>الكمية</th><th></th></tr></thead>
            <tbody>
              {vs.map((v) => (
                <tr key={v.key}>
                  <td><input value={v.color} onChange={(e) => upd(v.key, { color: e.target.value })} aria-label="اللون" /></td>
                  <td><input value={v.size} onChange={(e) => upd(v.key, { size: e.target.value })} aria-label="المقاس" /></td>
                  <td><input type="number" min={0} value={v.price ?? ""} placeholder="—" onChange={(e) => upd(v.key, { price: e.target.value === "" ? null : +e.target.value })} aria-label="سعر خاص" dir="ltr" /></td>
                  <td><input type="number" min={0} value={v.stock} onChange={(e) => upd(v.key, { stock: Math.max(0, +e.target.value || 0) })} aria-label="الكمية" dir="ltr" style={{ maxWidth: 100 }} /></td>
                  <td><button type="button" className="rm" onClick={() => setVs((cur) => (cur.length > 1 ? cur.filter((x) => x.key !== v.key) : cur))}>حذف</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "space-between", flexWrap: "wrap", marginTop: 10 }}>
          <button type="button" className="btn ghost sm" onClick={() => setVs((cur) => [...cur, { color: "", size: "", price: null, stock: 0, key: k() }])}>+ سطر</button>
          <span className="mut">المجموع: {vs.reduce((s, v) => s + v.stock, 0)} قطعة{vs.some((v) => v.price) ? ` · أعلى سعر ${money(Math.max(...vs.map((v) => v.price ?? 0)))}` : ""}</span>
        </div>
      </div>
      <div style={{ position: "sticky", bottom: 0, background: "var(--bg)", padding: "12px 0", marginTop: 12, borderTop: "1px solid var(--line)", display: "flex", gap: 10 }}>
        <button className="btn acc" disabled={pending}>{pending ? "جاري الحفظ…" : p ? "حفظ التعديلات" : "إضافة المنتج"}</button>
        {p && <a className="btn ghost" href={`/p/${p.id}`} target="_blank" rel="noopener">عرض بالمتجر ↗</a>}
      </div>
    </form>
  );
}
