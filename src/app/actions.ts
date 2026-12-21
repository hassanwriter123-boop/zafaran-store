"use server";
import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { updateTag } from "next/cache";
import { and, eq, gte, isNull, lt, or, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { coupons, orderItems, orders, provinces, variants } from "@/db/schema";
import { evalCoupon, priceLines, shippingFor, type InLine } from "@/lib/orders";
import { normalizeIraqiPhone } from "@/lib/phone";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { notifyNewOrder } from "@/lib/notify";

const LinesSchema = z.array(z.object({ variantId: z.number().int().positive(), qty: z.number().int().min(1).max(99) })).max(50);

export async function quoteCart(lines: InLine[]) {
  const parsed = LinesSchema.safeParse(lines);
  if (!parsed.success) return { items: [], subtotal: 0 };
  const items = await priceLines(parsed.data);
  return { items, subtotal: items.filter((i) => i.ok).reduce((s, i) => s + i.price * i.qty, 0) };
}

export async function checkCoupon(code: string, lines: InLine[]) {
  const ip = await clientIp();
  if (!rateLimit(`coupon:${ip}`, 20, 10 * 60_000)) return { ok: false, discount: 0, message: "محاولات كثيرة، جرّب بعد شوية" };
  const { subtotal } = await quoteCart(lines);
  const r = await evalCoupon(String(code).slice(0, 40), subtotal);
  return { ok: r.ok, discount: r.discount, message: r.message };
}

const OrderSchema = z.object({
  name: z.string().trim().min(3, "اكتب الاسم الكامل").max(80),
  phone: z.string().trim().min(10, "رقم الهاتف غير صحيح").max(20),
  province: z.string().trim().min(2, "اختر المحافظة").max(40),
  area: z.string().trim().min(2, "اكتب المنطقة أو الحي").max(80),
  address: z.string().trim().min(5, "اكتب أقرب نقطة دالة").max(200),
  notes: z.string().trim().max(300).optional().default(""),
  payment: z.enum(["cod", "zaincash"]),
  coupon: z.string().trim().max(40).optional().default(""),
  website: z.string().max(0).optional(), // حقل مخفي ضد البوتات
  lines: LinesSchema.min(1, "السلة فارغة"),
});

export type PlaceOrderResult =
  | { ok: true; number: string; token: string; total: number }
  | { ok: false; error: string; fields?: Record<string, string>; refresh?: boolean };

class StockError extends Error {}

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const ip = await clientIp();
  if (!rateLimit(`order:${ip}`, 8, 10 * 60_000)) return { ok: false, error: "طلبات كثيرة من نفس الجهاز، جرّب بعد 10 دقائق أو راسلنا على واتساب." };

  const parsed = OrderSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "تأكد من المعلومات المؤشرة", fields };
  }
  const d = parsed.data;
  const phone = normalizeIraqiPhone(d.phone);
  if (!phone) return { ok: false, error: "تأكد من رقم الهاتف", fields: { phone: "اكتب رقم عراقي مثل 07701234567" } };

  const [prov] = await db.select().from(provinces).where(eq(provinces.name, d.province));
  if (!prov) return { ok: false, error: "اختر المحافظة", fields: { province: "اختر المحافظة من القائمة" } };

  const items = await priceLines(d.lines);
  const bad = items.filter((i) => !i.ok);
  if (bad.length) return { ok: false, error: `بعض المنتجات تغيّر توفرها: ${bad.map((b) => `${b.name} (${b.problem})`).join("، ")}`, refresh: true };

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const cpn = d.coupon ? await evalCoupon(d.coupon, subtotal) : null;
  if (d.coupon && !cpn?.ok) return { ok: false, error: cpn?.message || "الكود غير صحيح", fields: { coupon: cpn?.message || "الكود غير صحيح" } };
  const discount = cpn?.ok ? cpn.discount : 0;
  const shipping = shippingFor(subtotal, prov.shippingFee);
  const total = subtotal - discount + shipping;
  const token = randomBytes(18).toString("base64url");

  try {
    const number = await db.transaction(async (tx) => {
      const seq = await tx.execute<{ n: string }>(sql`select nextval('order_number_seq') as n`);
      const num = `ZF-${seq.rows[0].n}`;
      const [o] = await tx.insert(orders).values({
        number: num, token, customerName: d.name, phone, province: prov.name, area: d.area, address: d.address, notes: d.notes,
        subtotal, shipping, discount, total, couponCode: cpn?.ok ? cpn.coupon.code : null, paymentMethod: d.payment,
      }).returning({ id: orders.id });
      for (const it of items) {
        const upd = await tx.update(variants).set({ stock: sql`${variants.stock} - ${it.qty}` })
          .where(and(eq(variants.id, it.variantId), gte(variants.stock, it.qty))).returning({ id: variants.id });
        if (!upd.length) throw new StockError(it.name);
      }
      await tx.insert(orderItems).values(items.map((it) => ({
        orderId: o.id, productId: it.productId, variantId: it.variantId, name: it.name, variantLabel: it.label, image: it.image, unitPrice: it.price, qty: it.qty,
      })));
      if (cpn?.ok) {
        const u = await tx.update(coupons).set({ usedCount: sql`${coupons.usedCount} + 1` })
          .where(and(eq(coupons.id, cpn.coupon.id), or(isNull(coupons.maxUses), lt(coupons.usedCount, sql`${coupons.maxUses}`)))).returning({ id: coupons.id });
        if (!u.length) throw new Error("COUPON_USED_UP");
      }
      return num;
    });

    updateTag("catalog");
    after(() => notifyNewOrder({ number, customerName: d.name, phone, province: prov.name, total, items: items.map((i) => ({ name: i.name, label: i.label, qty: i.qty })) }));
    return { ok: true, number, token, total };
  } catch (e) {
    if (e instanceof StockError) return { ok: false, error: `للأسف «${e.message}» خلص قبل شوية. حدّثنا السلة.`, refresh: true };
    if (e instanceof Error && e.message === "COUPON_USED_UP") return { ok: false, error: "كود الخصم استُخدم بالكامل", fields: { coupon: "الكود استُخدم بالكامل" } };
    console.error("placeOrder failed", e);
    return { ok: false, error: "صار خطأ أثناء حفظ الطلب. جرّب مرة ثانية أو اطلب على واتساب." };
  }
}

export type TrackResult =
  | { ok: true; order: { number: string; status: string; createdAt: string; total: number; shipping: number; discount: number; province: string; items: { name: string; label: string; qty: number; unitPrice: number }[] }[] }
  | { ok: false; error: string };

export async function trackOrder(_: unknown, form: FormData): Promise<TrackResult> {
  const ip = await clientIp();
  if (!rateLimit(`track:${ip}`, 15, 10 * 60_000)) return { ok: false, error: "محاولات كثيرة، جرّب بعد شوية" };
  const phone = normalizeIraqiPhone(String(form.get("phone") || ""));
  const numRaw = String(form.get("number") || "").trim().toUpperCase().replace(/\s/g, "");
  if (!numRaw) return { ok: false, error: "اكتب رقم الطلب (مثل ZF-10001)" };
  if (!phone) return { ok: false, error: "اكتب رقم الهاتف اللي طلبت بيه" };
  const where = and(eq(orders.phone, phone), eq(orders.number, numRaw.startsWith("ZF-") ? numRaw : `ZF-${numRaw}`));
  const rows = await db.query.orders.findMany({ where, with: { items: true }, limit: 1 });
  if (!rows.length) return { ok: false, error: "ما لكينا طلب بهذي المعلومات. تأكد من الرقم أو راسلنا على واتساب." };
  return {
    ok: true,
    order: rows.map((o) => ({
      number: o.number, status: o.status, createdAt: o.createdAt.toISOString(), total: o.total, shipping: o.shipping, discount: o.discount, province: o.province,
      items: o.items.map((i) => ({ name: i.name, label: i.variantLabel, qty: i.qty, unitPrice: i.unitPrice })),
    })),
  };
}
