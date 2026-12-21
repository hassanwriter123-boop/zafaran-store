import Link from "next/link";
import { sql, desc, eq, lte } from "drizzle-orm";
import { db } from "@/db";
import { orders, settings, variants } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/money";
import { fmtDate, fmtDay } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/site";

export const instant = false;

const OPEN = sql`${orders.status} not in ('cancelled','returned')`;

export default async function Dashboard() {
  await requireAdmin();
  const day = sql`date_trunc('day', ${orders.createdAt} at time zone 'Asia/Baghdad')`;
  const today = sql`date_trunc('day', now() at time zone 'Asia/Baghdad')`;
  const [[k], byStatus, daily, recent, top, low, wa] = await Promise.all([
    db.select({
      todayCount: sql<number>`count(*) filter (where ${day} = ${today})::int`,
      todaySales: sql<number>`coalesce(sum(${orders.total}) filter (where ${day} = ${today} and ${OPEN}),0)::int`,
      monthSales: sql<number>`coalesce(sum(${orders.total}) filter (where date_trunc('month', ${orders.createdAt} at time zone 'Asia/Baghdad') = date_trunc('month', now() at time zone 'Asia/Baghdad') and ${OPEN}),0)::int`,
      monthCount: sql<number>`count(*) filter (where date_trunc('month', ${orders.createdAt} at time zone 'Asia/Baghdad') = date_trunc('month', now() at time zone 'Asia/Baghdad') and ${OPEN})::int`,
      pending: sql<number>`count(*) filter (where ${orders.status} = 'pending')::int`,
    }).from(orders),
    db.select({ status: orders.status, n: sql<number>`count(*)::int` }).from(orders).groupBy(orders.status),
    db.execute<{ d: string; total: number; n: number }>(sql`
      select to_char(g.d, 'YYYY-MM-DD') as d, coalesce(sum(o.total) filter (where o.status not in ('cancelled','returned')),0)::int as total, count(o.id)::int as n
      from generate_series(date_trunc('day', now() at time zone 'Asia/Baghdad') - interval '13 day', date_trunc('day', now() at time zone 'Asia/Baghdad'), interval '1 day') g(d)
      left join orders o on date_trunc('day', o.created_at at time zone 'Asia/Baghdad') = g.d
      group by g.d order by g.d`),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8),
    db.execute<{ name: string; qty: number; revenue: number }>(sql`
      select oi.name, sum(oi.qty)::int as qty, sum(oi.qty * oi.unit_price)::int as revenue
      from order_items oi join orders o on o.id = oi.order_id
      where o.created_at > now() - interval '30 day' and o.status not in ('cancelled','returned')
      group by oi.name order by qty desc limit 5`),
    db.select({ n: sql<number>`count(*)::int` }).from(variants).where(lte(variants.stock, 2)),
    db.query.settings.findFirst({ where: eq(settings.key, "whatsapp") }),
  ]);
  const max = Math.max(1, ...daily.rows.map((r) => r.total));
  return (
    <>
      <h1>الرئيسية والتقارير</h1>
      {!wa?.value && <p className="alert err" role="status">ما حاطيت رقم واتساب للمتجر، فأزرار الواتساب مخفية عن الزبائن. <Link href="/admin/settings#whatsapp">حط الرقم من الإعدادات ←</Link></p>}
      <div className="kpis">
        <div className="hot"><span>طلبات جديدة تنتظر التأكيد</span><b>{k.pending}</b><Link href="/admin/orders?s=pending" style={{ color: "#fff" }}>عرض ←</Link></div>
        <div><span>طلبات اليوم</span><b>{k.todayCount}</b><span className="mut">{money(k.todaySales)}</span></div>
        <div><span>مبيعات هذا الشهر</span><b>{money(k.monthSales)}</b><span className="mut">{k.monthCount} طلب</span></div>
        <div><span>خيارات مخزونها 2 أو أقل</span><b>{low[0].n}</b><Link href="/admin/products?low=1">عرض ←</Link></div>
      </div>
      <div className="grid2">
        <div className="card-b">
          <h2 style={{ fontSize: 22 }}>المبيعات آخر 14 يوم</h2>
          <div className="bars" aria-label="مخطط المبيعات اليومية">
            {daily.rows.map((r) => <div key={r.d} style={{ height: `${(r.total / max) * 100}%` }} data-v={`${fmtDay(r.d + "T12:00:00+03:00")}: ${money(r.total)} (${r.n})`} title={`${r.d}: ${money(r.total)}`} />)}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }} className="mut">
            <span>{fmtDay(daily.rows[0].d + "T12:00:00+03:00")}</span><span>اليوم</span>
          </div>
        </div>
        <div className="card-b">
          <h2 style={{ fontSize: 22 }}>الأكثر مبيعاً (30 يوم)</h2>
          {top.rows.length ? (
            <table><thead><tr><th>المنتج</th><th>القطع</th><th>المبلغ</th></tr></thead>
              <tbody>{top.rows.map((t) => <tr key={t.name}><td>{t.name}</td><td>{t.qty}</td><td>{money(t.revenue)}</td></tr>)}</tbody></table>
          ) : <p className="mut">ماكو مبيعات بعد.</p>}
          <p className="mut" style={{ fontSize: 14 }}>حسب الحالة: {byStatus.map((s) => `${STATUS_LABEL[s.status]} ${s.n}`).join(" · ") || "—"}</p>
        </div>
      </div>
      <div className="card-b" style={{ marginTop: 16 }}>
        <div className="sechd" style={{ marginBottom: 6 }}><h2 style={{ fontSize: 22, margin: 0 }}>آخر الطلبات</h2><Link className="btn ghost sm" href="/admin/orders">كل الطلبات</Link></div>
        <div className="scroll">
          <table>
            <thead><tr><th>الرقم</th><th>التاريخ</th><th>الزبون</th><th>المحافظة</th><th>المبلغ</th><th>الحالة</th></tr></thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.id}`} dir="ltr">{o.number}</Link></td>
                  <td>{fmtDate(o.createdAt)}</td><td>{o.customerName}</td><td>{o.province}</td><td>{money(o.total)}</td>
                  <td><span className={`st ${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recent.length && <p className="mut">ماكو طلبات بعد.</p>}
        </div>
      </div>
    </>
  );
}
