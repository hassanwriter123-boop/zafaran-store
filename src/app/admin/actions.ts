"use server";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { admins, coupons, orderItems, orders, productImages, products, provinces, settings, variants } from "@/db/schema";
import { normalizeIraqiPhone } from "@/lib/phone";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { saveImage } from "@/lib/upload";

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

/* ---------- الدخول ---------- */
export async function login(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") || "").trim().slice(0, 60);
  const password = String(form.get("password") || "").slice(0, 200);
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000) || !rateLimit(`login-u:${username}`, 8, 15 * 60_000)) {
    return { error: "محاولات كثيرة. انتظر 15 دقيقة وجرّب." };
  }
  const [a] = await db.select().from(admins).where(eq(admins.username, username));
  // نقارن دائماً حتى لو المستخدم مو موجود حتى ما نكشف أسماء الحسابات بالتوقيت
  const ok = await bcrypt.compare(password, a?.passwordHash ?? "$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!a || !ok) return { error: "اسم المستخدم أو كلمة السر غلط" };
  await createSession({ id: a.id, username: a.username });
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const cur = String(form.get("current") || "");
  const next = String(form.get("next") || "");
  if (next.length < 10) return { error: "كلمة السر الجديدة لازم 10 أحرف على الأقل" };
  if (next !== String(form.get("confirm") || "")) return { error: "التأكيد ما يطابق" };
  const [a] = await db.select().from(admins).where(eq(admins.id, me.id));
  if (!a || !(await bcrypt.compare(cur, a.passwordHash))) return { error: "كلمة السر الحالية غلط" };
  await db.update(admins).set({ passwordHash: await bcrypt.hash(next, 12) }).where(eq(admins.id, me.id));
  return { ok: true, message: "تغيّرت كلمة السر ✓" };
}

/* ---------- الطلبات ---------- */
const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "returned"] as const;
const CLOSED = ["cancelled", "returned"];

export async function updateOrderStatus(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = String(form.get("status"));
  if (!Number.isInteger(id) || !(STATUSES as readonly string[]).includes(status)) return;
  let restocked = false;
  await db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
    if (!o || o.status === status || CLOSED.includes(o.status)) return;
    if (CLOSED.includes(status)) {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, id));
      for (const it of items) {
        if (it.variantId) await tx.update(variants).set({ stock: sql`${variants.stock} + ${it.qty}` }).where(eq(variants.id, it.variantId));
      }
      if (o.couponCode) await tx.update(coupons).set({ usedCount: sql`greatest(${coupons.usedCount} - 1, 0)` }).where(eq(coupons.code, o.couponCode));
      restocked = true;
    }
    await tx.update(orders).set({ status: status as (typeof STATUSES)[number], updatedAt: new Date() }).where(eq(orders.id, id));
  });
  if (restocked) updateTag("catalog");
  refresh();
}

/* ---------- المنتجات ---------- */
const VariantIn = z.object({
  id: z.number().int().positive().optional(),
  color: z.string().trim().max(40).default(""),
  size: z.string().trim().max(40).default(""),
  price: z.number().int().min(0).max(100_000_000).nullable().optional(),
  stock: z.number().int().min(0).max(1_000_000),
});
const ProductIn = z.object({
  name: z.string().trim().min(2, "اكتب اسم المنتج").max(120),
  description: z.string().trim().max(3000).default(""),
  categoryId: z.coerce.number().int().positive("اختر القسم"),
  type: z.string().trim().max(30).default("general"),
  price: z.coerce.number().int("السعر رقم صحيح").min(0).max(100_000_000),
  comparePrice: z.union([z.literal(""), z.coerce.number().int().min(0).max(100_000_000)]).optional(),
  optionLabel: z.string().trim().max(30).optional(),
  featured: z.boolean(),
  active: z.boolean(),
});

export async function saveProduct(_: FormState, form: FormData): Promise<FormState & { id?: number }> {
  await requireAdmin();
  const id = Number(form.get("id")) || 0;
  const parsed = ProductIn.safeParse({
    name: form.get("name"), description: form.get("description") ?? "", categoryId: form.get("categoryId"), type: form.get("type") || "general",
    price: form.get("price"), comparePrice: form.get("comparePrice") ?? "", optionLabel: form.get("optionLabel") ?? "",
    featured: form.get("featured") === "on", active: form.get("active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || "تأكد من الحقول" };
  let vs: z.infer<typeof VariantIn>[];
  try {
    vs = z.array(VariantIn).min(1, "أضف خيار واحد على الأقل").max(300).parse(JSON.parse(String(form.get("variants") || "[]")));
  } catch (e) {
    return { error: e instanceof z.ZodError ? e.issues[0]?.message ?? "تأكد من الخيارات" : "تأكد من الخيارات" };
  }
  const keys = vs.map((v) => `${v.color}|${v.size}`);
  if (new Set(keys).size !== keys.length) return { error: "فيه خيارين بنفس اللون والمقاس" };
  const keepImages: number[] = JSON.parse(String(form.get("keepImages") || "[]")).filter((n: unknown) => Number.isInteger(n));
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 8);
  let uploaded: string[];
  try {
    uploaded = await Promise.all(files.map(saveImage));
  } catch (e) {
    return { error: e instanceof Error ? e.message : "فشل رفع الصورة" };
  }
  const p = parsed.data;
  const values = {
    name: p.name, description: p.description, categoryId: p.categoryId, type: p.type, price: p.price,
    comparePrice: p.comparePrice === "" || p.comparePrice == null || p.comparePrice === 0 ? null : p.comparePrice,
    optionLabel: p.optionLabel || null, featured: p.featured, active: p.active,
  };
  const pid = await db.transaction(async (tx) => {
    let pid = id;
    if (pid) await tx.update(products).set(values).where(eq(products.id, pid));
    else [{ id: pid }] = await tx.insert(products).values(values).returning({ id: products.id });

    // الصور
    if (id) {
      await tx.delete(productImages).where(keepImages.length
        ? and(eq(productImages.productId, pid), notInArray(productImages.id, keepImages))
        : eq(productImages.productId, pid));
    }
    const kept = keepImages.length ? await tx.select({ id: productImages.id }).from(productImages).where(and(eq(productImages.productId, pid), inArray(productImages.id, keepImages))) : [];
    for (const [i, kid] of keepImages.filter((k) => kept.some((x) => x.id === k)).entries()) {
      await tx.update(productImages).set({ sort: i }).where(eq(productImages.id, kid));
    }
    if (uploaded.length) {
      await tx.insert(productImages).values(uploaded.map((url, i) => ({ productId: pid, url, alt: p.name, sort: kept.length + i })));
    }

    // الخيارات (اللون/المقاس/المخزون)
    const existing = await tx.select({ id: variants.id }).from(variants).where(eq(variants.productId, pid));
    const sentIds = vs.filter((v) => v.id).map((v) => v.id!);
    const toDelete = existing.map((e) => e.id).filter((x) => !sentIds.includes(x));
    if (toDelete.length) await tx.delete(variants).where(inArray(variants.id, toDelete));
    for (const v of vs) {
      const row = { color: v.color, size: v.size, price: v.price ?? null, stock: v.stock };
      if (v.id && existing.some((e) => e.id === v.id)) await tx.update(variants).set(row).where(and(eq(variants.id, v.id), eq(variants.productId, pid)));
      else await tx.insert(variants).values({ ...row, productId: pid });
    }
    return pid;
  }).catch((e) => {
    console.error("saveProduct", e);
    return 0;
  });
  if (!pid) return { error: "صار خطأ أثناء الحفظ. تأكد ما فيه خيارين بنفس اللون والمقاس." };
  updateTag("catalog");
  redirect(`/admin/products/${pid}?${id ? "saved" : "created"}=1`);
}

export async function toggleProduct(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const field = form.get("field") === "featured" ? "featured" : "active";
  if (!Number.isInteger(id)) return;
  await db.update(products).set({ [field]: sql`not ${products[field]}` }).where(eq(products.id, id));
  updateTag("catalog");
}

/* ---------- الكوبونات ---------- */
const CouponIn = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, "الكود: حروف إنجليزية وأرقام فقط (3–30)"),
  type: z.enum(["percent", "fixed"]),
  value: z.coerce.number().int().min(1, "القيمة لازم أكبر من صفر"),
  minOrder: z.coerce.number().int().min(0).default(0),
  maxUses: z.union([z.literal(""), z.coerce.number().int().min(1)]).optional(),
  expiresAt: z.string().optional(),
});

export async function createCoupon(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const r = CouponIn.safeParse(Object.fromEntries(form));
  if (!r.success) return { error: r.error.issues[0]?.message };
  const c = r.data;
  if (c.type === "percent" && c.value > 90) return { error: "النسبة لازم 90% أو أقل" };
  const exp = c.expiresAt ? new Date(`${c.expiresAt}T23:59:59+03:00`) : null;
  try {
    await db.insert(coupons).values({ code: c.code, type: c.type, value: c.value, minOrder: c.minOrder, maxUses: c.maxUses === "" || c.maxUses == null ? null : c.maxUses, expiresAt: exp && !isNaN(+exp) ? exp : null });
  } catch {
    return { error: "الكود موجود مسبقاً" };
  }
  refresh();
  return { ok: true, message: `انضاف الكود ${c.code} ✓` };
}

export async function toggleCoupon(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (form.get("delete") === "1") await db.delete(coupons).where(eq(coupons.id, id));
  else await db.update(coupons).set({ active: sql`not ${coupons.active}` }).where(eq(coupons.id, id));
  refresh();
}

/* ---------- رقم واتساب المتجر ---------- */
export async function saveContact(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = String(form.get("whatsapp") || "").trim();
  const phone = raw ? normalizeIraqiPhone(raw) : "";
  if (phone === null) return { error: "الرقم مو صحيح. اكتبه بهالشكل: 07XXXXXXXXX" };
  await db.insert(settings).values({ key: "whatsapp", value: phone })
    .onConflictDoUpdate({ target: settings.key, set: { value: phone, updatedAt: new Date() } });
  updateTag("settings");
  return { ok: true, message: phone ? "انحفظ الرقم ✓ هسة يظهر بالمتجر وتوصلك عليه الطلبات" : "انشال الرقم ✓ أزرار الواتساب اختفت من المتجر" };
}

/* ---------- المحافظات ---------- */
export async function saveProvinces(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const rows = await db.select().from(provinces);
  for (const p of rows) {
    const fee = Number(form.get(`fee-${p.id}`));
    const days = String(form.get(`days-${p.id}`) || p.deliveryDays).trim().slice(0, 30);
    if (!Number.isInteger(fee) || fee < 0 || fee > 1_000_000) return { error: `أجور ${p.name} غير صحيحة` };
    if (fee !== p.shippingFee || days !== p.deliveryDays) await db.update(provinces).set({ shippingFee: fee, deliveryDays: days }).where(eq(provinces.id, p.id));
  }
  updateTag("catalog");
  return { ok: true, message: "انحفظت أجور التوصيل ✓" };
}
