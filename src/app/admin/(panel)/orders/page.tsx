import Link from "next/link";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/money";
import { fmtDate } from "@/lib/format";
import { phoneToWa } from "@/lib/phone";
import { STATUS_LABEL } from "@/lib/site";
import { StatusSelect } from "../status-select";

export const instant = false;

const PER = 30;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const s = typeof sp.s === "string" && sp.s in STATUS_LABEL ? sp.s : "";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const conds: SQL[] = [];
  if (s) conds.push(eq(orders.status, s as "pending"));
  if (q) conds.push(or(ilike(orders.number, `%${q}%`), ilike(orders.phone, `%${q.replace(/\s/g, "")}%`), ilike(orders.customerName, `%${q}%`))!);
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ n }], counts] = await Promise.all([
    db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(PER).offset((page - 1) * PER),
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(where),
    db.select({ status: orders.status, n: sql<number>`count(*)::int` }).from(orders).groupBy(orders.status),
  ]);
  const cnt = (k: string) => counts.find((c) => c.status === k)?.n ?? 0;
  const link = (o: Record<string, string | number>) => {
    const u = new URLSearchParams();
    const m = { s, q, ...o };
    for (const [k, v] of Object.entries(m)) if (v && !(k === "page" && String(v) === "1")) u.set(k, String(v));
    return `/admin/orders${u.size ? `?${u}` : ""}`;
  };
  return (
    <>
      <div className="sechd">
        <h1 style={{ margin: 0 }}>الطلبات</h1>
        <a className="btn ghost sm" href={`/admin/orders/export${s ? `?s=${s}` : ""}`}>تنزيل Excel (CSV)</a>
      </div>
      <div className="tabs">
        <Link className={`chip${!s ? " on" : ""}`} href={link({ s: "", page: 1 })} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>الكل</Link>
        {Object.entries(STATUS_LABEL).map(([k, v]) => (
          <Link key={k} className={`chip${s === k ? " on" : ""}`} href={link({ s: k, page: 1 })} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none", whiteSpace: "nowrap" }}>{v} ({cnt(k)})</Link>
        ))}
      </div>
      <form style={{ display: "flex", gap: 8, marginBottom: 14, maxWidth: 520 }}>
        {s && <input type="hidden" name="s" value={s} />}
        <input className="in" name="q" defaultValue={q} placeholder="بحث برقم الطلب أو الهاتف أو الاسم" />
        <button className="btn sm">بحث</button>
      </form>
      <div className="card-b scroll">
        <table className="mcards ocards">
          <thead><tr><th>الرقم</th><th>التاريخ</th><th>الزبون</th><th>الهاتف</th><th>المحافظة</th><th>المبلغ</th><th>الدفع</th><th>الحالة</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="c-num"><Link href={`/admin/orders/${o.id}`} dir="ltr" style={{ fontWeight: 700 }}>{o.number}</Link></td>
                <td className="c-date" style={{ whiteSpace: "nowrap" }}>{fmtDate(o.createdAt)}</td>
                <td className="c-name">{o.customerName}</td>
                <td className="c-phone"><a href={`https://wa.me/${phoneToWa(o.phone)}`} target="_blank" rel="noopener" dir="ltr">{o.phone}</a></td>
                <td className="c-prov">{o.province}</td>
                <td className="c-total" style={{ whiteSpace: "nowrap", fontWeight: 700 }}>{money(o.total)}</td>
                <td className="c-pay">{o.paymentMethod === "cod" ? "عند الاستلام" : "زين كاش"}</td>
                <td className="c-st"><StatusSelect id={o.id} status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="mut" style={{ padding: 12 }}>ماكو طلبات{q || s ? " تطابق البحث" : " بعد"}.</p>}
      </div>
      {n > PER && (
        <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
          {page > 1 && <Link className="btn ghost sm" href={link({ page: page - 1 })}>السابق</Link>}
          <span className="mut">صفحة {page} من {Math.ceil(n / PER)}</span>
          {page * PER < n && <Link className="btn ghost sm" href={link({ page: page + 1 })}>التالي</Link>}
        </div>
      )}
    </>
  );
}
