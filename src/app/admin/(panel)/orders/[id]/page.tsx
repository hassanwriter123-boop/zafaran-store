import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/money";
import { fmtDate } from "@/lib/format";
import { phoneToWa } from "@/lib/phone";
import { PAYMENT_LABEL, STATUS_LABEL } from "@/lib/site";
import { StatusSelect } from "../../status-select";

export const instant = false;

export default async function OrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const o = await db.query.orders.findFirst({ where: eq(orders.id, Number(id) || 0), with: { items: true } });
  if (!o) notFound();
  const list = o.items.map((i) => `• ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} ×${i.qty}`).join("\n");
  const confirmMsg = `هلا ${o.customerName} 🌷\nمعك متجر الزعفران بخصوص طلبك ${o.number}:\n${list}\nالإجمالي: ${money(o.total)}\nالعنوان: ${o.province} — ${o.area} — ${o.address}\nنأكد الطلب؟`;
  const shipMsg = `هلا ${o.customerName}، طلبك ${o.number} طلع للتوصيل 🚚 ويوصلك خلال ${o.province === "بغداد" ? "يوم" : "1–2 يوم"}. المبلغ: ${money(o.total)}`;
  return (
    <>
      <Link href="/admin/orders" className="mut">← كل الطلبات</Link>
      <div className="sechd" style={{ marginTop: 8 }}>
        <h1 style={{ margin: 0 }}>طلب <span dir="ltr">{o.number}</span></h1>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}><span className={`st ${o.status}`}>{STATUS_LABEL[o.status]}</span><StatusSelect id={o.id} status={o.status} /></div>
      </div>
      <div className="grid2">
        <div className="card-b">
          <h2 style={{ fontSize: 22 }}>الزبون والتوصيل</h2>
          <p><b>{o.customerName}</b><br /><a href={`tel:${o.phone}`} dir="ltr">{o.phone}</a></p>
          <p>{o.province} — {o.area}<br />{o.address}</p>
          {o.notes && <p className="note">ملاحظات: {o.notes}</p>}
          <p className="mut">{fmtDate(o.createdAt)} · {PAYMENT_LABEL[o.paymentMethod]}{o.couponCode ? ` · كود ${o.couponCode}` : ""}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a className="btn wa sm" target="_blank" rel="noopener" href={`https://wa.me/${phoneToWa(o.phone)}?text=${encodeURIComponent(confirmMsg)}`}>رسالة تأكيد على واتساب</a>
            <a className="btn ghost sm" target="_blank" rel="noopener" href={`https://wa.me/${phoneToWa(o.phone)}?text=${encodeURIComponent(shipMsg)}`}>رسالة «طلع للتوصيل»</a>
          </div>
        </div>
        <div className="card-b">
          <h2 style={{ fontSize: 22 }}>المنتجات</h2>
          {o.items.map((i) => (
            <div key={i.id} style={{ display: "grid", gridTemplateColumns: "48px minmax(0,1fr) auto", gap: 10, alignItems: "center", padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
              {i.image ? <Image className="tbl-img" src={i.image} alt="" width={48} height={60} /> : <span />}
              <span>{i.productId ? <Link href={`/admin/products/${i.productId}`}>{i.name}</Link> : i.name}{i.variantLabel && <span className="mut"> — {i.variantLabel}</span>} × {i.qty}</span>
              <b>{money(i.unitPrice * i.qty)}</b>
            </div>
          ))}
          <div className="sum" style={{ position: "static", marginTop: 12 }}>
            <div className="r"><span>المجموع</span><b>{money(o.subtotal)}</b></div>
            {o.discount > 0 && <div className="r"><span>الخصم</span><b>−{money(o.discount)}</b></div>}
            <div className="r"><span>التوصيل</span><b>{o.shipping ? money(o.shipping) : "مجاني"}</b></div>
            <div className="r tot"><span>الإجمالي</span><span>{money(o.total)}</span></div>
          </div>
        </div>
      </div>
    </>
  );
}
