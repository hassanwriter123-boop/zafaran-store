import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getAdmin } from "@/lib/auth";
import { PAYMENT_LABEL, STATUS_LABEL } from "@/lib/site";

const esc = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // منع حقن الصيغ بالإكسل
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const admin = await getAdmin();
  if (!admin) return new Response("Unauthorized", { status: 401 });
  const s = new URL(req.url).searchParams.get("s");
  const rows = await db.query.orders.findMany({
    where: s && s in STATUS_LABEL ? eq(orders.status, s as "pending") : undefined,
    orderBy: desc(orders.createdAt), with: { items: true }, limit: 5000,
  });
  const head = ["رقم الطلب", "التاريخ", "الاسم", "الهاتف", "المحافظة", "المنطقة", "العنوان", "المنتجات", "المجموع", "الخصم", "التوصيل", "الإجمالي", "الدفع", "الحالة", "ملاحظات"];
  const lines = rows.map((o) => [
    o.number, o.createdAt.toISOString(), o.customerName, o.phone, o.province, o.area, o.address,
    o.items.map((i) => `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} x${i.qty}`).join(" | "),
    o.subtotal, o.discount, o.shipping, o.total, PAYMENT_LABEL[o.paymentMethod], STATUS_LABEL[o.status], o.notes,
  ].map(esc).join(","));
  const csv = "\ufeff" + [head.map(esc).join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="orders.csv"`,
      "cache-control": "no-store",
    },
  });
}
