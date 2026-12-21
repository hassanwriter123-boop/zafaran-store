import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { coupons, productImages, variants } from "@/db/schema";
import { SITE } from "./site";

export type InLine = { variantId: number; qty: number };
export type PricedLine = {
  variantId: number; productId: number; name: string; image: string; label: string;
  price: number; stock: number; qty: number; ok: boolean; problem?: string;
};

export async function priceLines(lines: InLine[]): Promise<PricedLine[]> {
  const clean = lines.filter((l) => Number.isInteger(l.variantId) && l.variantId > 0 && Number.isInteger(l.qty) && l.qty > 0).slice(0, 50);
  if (!clean.length) return [];
  const rows = await db.query.variants.findMany({
    where: inArray(variants.id, clean.map((l) => l.variantId)),
    with: { product: { with: { images: { orderBy: asc(productImages.sort), limit: 1 } } } },
  });
  return clean.map((l) => {
    const v = rows.find((r) => r.id === l.variantId);
    if (!v || !v.product.active) {
      return { variantId: l.variantId, productId: 0, name: "منتج غير متوفر", image: "/products/placeholder.svg", label: "", price: 0, stock: 0, qty: l.qty, ok: false, problem: "هذا المنتج ما بقى متوفر" };
    }
    const qty = Math.min(l.qty, 99);
    const price = v.price ?? v.product.price;
    const base = {
      variantId: v.id, productId: v.productId, name: v.product.name, image: v.product.images[0]?.url ?? "/products/placeholder.svg",
      label: [v.color, v.size].filter(Boolean).join(" · "), price, stock: v.stock, qty,
    };
    if (v.stock <= 0) return { ...base, ok: false, problem: "نفدت الكمية" };
    if (qty > v.stock) return { ...base, ok: false, problem: `المتوفر ${v.stock} فقط` };
    return { ...base, ok: true };
  });
}

export const shippingFor = (subtotal: number, fee: number) => (subtotal >= SITE.freeShippingOver || subtotal === 0 ? 0 : fee);

export async function evalCoupon(code: string, subtotal: number) {
  const c = code.trim().toUpperCase();
  if (!c) return { ok: false as const, discount: 0, message: "" };
  const [row] = await db.select().from(coupons).where(and(eq(sql`upper(${coupons.code})`, c), eq(coupons.active, true)));
  if (!row) return { ok: false as const, discount: 0, message: "الكود غير صحيح" };
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) return { ok: false as const, discount: 0, message: "الكود منتهي" };
  if (row.maxUses != null && row.usedCount >= row.maxUses) return { ok: false as const, discount: 0, message: "الكود استُخدم بالكامل" };
  if (subtotal < row.minOrder) return { ok: false as const, discount: 0, message: `الكود يشتغل للطلبات فوق ${row.minOrder.toLocaleString("en-US")} د.ع` };
  const discount = row.type === "percent" ? Math.round((subtotal * Math.min(row.value, 100)) / 100) : Math.min(row.value, subtotal);
  return {
    ok: true as const, discount, coupon: row,
    message: row.type === "percent" ? `خصم ${row.value}%` : `خصم ${row.value.toLocaleString("en-US")} د.ع`,
  };
}
