import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { money } from "@/lib/money";
import { PAYMENT_LABEL, STATUS_LABEL, waLink } from "@/lib/site";
import { getContact } from "@/lib/data";
import { CheckIcon } from "@/components/icons";
import { Steps } from "@/components/cart-view";

export const metadata: Metadata = { title: "تم استلام طلبك", robots: { index: false } };

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

async function OrderContent({ params, searchParams }: PageProps<"/order/[number]">) {
  const [{ number }, sp] = await Promise.all([params, searchParams]);
  const t = typeof sp.t === "string" ? sp.t : "";
  const contact = await getContact();
  const o = await db.query.orders.findFirst({ where: eq(orders.number, decodeURIComponent(number)), with: { items: true } });
  if (!o || !t || !same(o.token, t)) notFound();
  const msg = `السلام عليكم، سويت طلب من الموقع\nرقم الطلب: ${o.number}\nالاسم: ${o.customerName}\nالمحافظة: ${o.province} — ${o.area}\n` +
    o.items.map((i) => `• ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} ×${i.qty}`).join("\n") +
    `\nالإجمالي: ${money(o.total)}\nالدفع: ${PAYMENT_LABEL[o.paymentMethod]}`;
  return (
    <>
      <Steps at={3} />
      <div className="done">
        <div className="ck"><CheckIcon width={44} height={44} /></div>
        <h1 style={{ fontSize: "clamp(30px,4vw,44px)" }}>شكراً {o.customerName.split(" ")[0]}، وصلنا طلبك!</h1>
        <p>رقم الطلب: <b dir="ltr">{o.number}</b> — الحالة: <span className="st">{STATUS_LABEL[o.status]}</span></p>
        <p className="mut">راح نتصل بيك على <span dir="ltr">{o.phone}</span> حتى نأكد الطلب ونرتب التوصيل. احفظ رقم الطلب حتى تتابعه.</p>
        {o.paymentMethod === "zaincash" && <p className="note">اخترت زين كاش: راح نرسلك رقم المحفظة على واتساب بعد التأكيد.</p>}
        <div className="sum" style={{ textAlign: "start", position: "static", margin: "18px 0" }}>
          {o.items.map((i) => (
            <div className="r" key={i.id}><span>{i.name}{i.variantLabel && <span className="mut"> — {i.variantLabel}</span>} × {i.qty}</span><b>{money(i.unitPrice * i.qty)}</b></div>
          ))}
          <div className="r"><span>المجموع</span><b>{money(o.subtotal)}</b></div>
          {o.discount > 0 && <div className="r"><span>الخصم</span><b>−{money(o.discount)}</b></div>}
          <div className="r"><span>التوصيل</span><b>{o.shipping ? money(o.shipping) : "مجاني"}</b></div>
          <div className="r tot"><span>الإجمالي</span><span>{money(o.total)}</span></div>
        </div>
        <div className="buy" style={{ justifyContent: "center" }}>
          {contact.wa && <a className="btn wa" href={waLink(contact.wa, msg)} target="_blank" rel="noopener">أرسل الطلب على واتساب للتأكيد السريع</a>}
          <Link className="btn ghost" href="/shop">أكمل التسوق</Link>
        </div>
        <p className="mut" style={{ fontSize: 14 }}>{contact.wa && <>واتساب المتجر: <span dir="ltr">{contact.display}</span> · </>}تتابع طلبك من <Link href="/track">صفحة تتبع الطلب</Link></p>
      </div>
    </>
  );
}

export default function OrderPage(props: PageProps<"/order/[number]">) {
  return (
    <section className="band"><div className="wrap">
      <Suspense fallback={<div className="loading-box">جاري التحميل…</div>}><OrderContent {...props} /></Suspense>
    </div></section>
  );
}
