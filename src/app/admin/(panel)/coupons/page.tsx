import { desc } from "drizzle-orm";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/money";
import { fmtDate } from "@/lib/format";
import { toggleCoupon } from "../../actions";
import { CouponForm } from "../forms";

export const instant = false;

export default async function CouponsPage() {
  await requireAdmin();
  const rows = await db.select().from(coupons).orderBy(desc(coupons.id));
  return (
    <>
      <h1>أكواد الخصم</h1>
      <CouponForm />
      <div className="card-b scroll" style={{ marginTop: 16 }}>
        <table>
          <thead><tr><th>الكود</th><th>الخصم</th><th>أقل طلب</th><th>الاستخدام</th><th>ينتهي</th><th>الحالة</th><th></th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} style={{ opacity: c.active ? 1 : 0.55 }}>
                <td dir="ltr" style={{ fontWeight: 800 }}>{c.code}</td>
                <td>{c.type === "percent" ? `${c.value}%` : money(c.value)}</td>
                <td>{c.minOrder ? money(c.minOrder) : "—"}</td>
                <td>{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                <td>{c.expiresAt ? fmtDate(c.expiresAt) : "—"}</td>
                <td>
                  <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><button className={`chip${c.active ? " on" : ""}`}>{c.active ? "فعّال" : "متوقف"}</button></form>
                </td>
                <td>
                  <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="delete" value="1" /><button className="rm">حذف</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="mut">ماكو أكواد.</p>}
      </div>
    </>
  );
}
