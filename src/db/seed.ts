/* تعبئة قاعدة البيانات بالأقسام والمنتجات والمحافظات وحساب المدير.
   التشغيل: npm run db:seed        (يتخطى المنتجات إذا موجودة)
            npm run db:seed -- --force   (يمسح المنتجات والأقسام ويعيد تعبئتها) */
import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { databaseUrl } from "./url";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import * as s from "./schema";
import data from "./seed-data.json";

type P = (typeof data.PRODUCTS)[number];

loadEnvConfig(process.cwd()); // يقرا .env.local محلياً، وعلى Vercel يستخدم متغيرات المشروع
const pool = new Pool({ connectionString: databaseUrl() });
const db = drizzle(pool, { schema: s });

async function main() {
  const force = process.argv.includes("--force");
  const existing = await db.select({ n: sql<number>`count(*)::int` }).from(s.categories);
  if (existing[0].n > 0 && !force) {
    console.log("الأقسام والمنتجات موجودة مسبقاً — تخطّيت (استخدم --force لإعادة التعبئة).");
  } else {
    await db.execute(sql`TRUNCATE product_images, variants, products, categories RESTART IDENTITY CASCADE`);
    const catIds = new Map<string, number>();
    for (const [i, c] of data.CATS.entries()) {
      const [row] = await db.insert(s.categories)
        .values({ slug: c.id, name: c.n, image: `/products/p${c.img}.jpg`, sort: i })
        .returning({ id: s.categories.id });
      catIds.set(c.id, row.id);
    }
    for (const p of data.PRODUCTS as P[]) {
      const [prod] = await db.insert(s.products).values({
        categoryId: catIds.get(p.cat)!,
        name: p.n,
        description: p.d,
        type: p.t,
        price: p.p,
        comparePrice: p.was ?? null,
        optionLabel: p.ol ?? null,
        featured: p.f,
        active: true,
      }).returning({ id: s.products.id });
      await db.insert(s.productImages).values({ productId: prod.id, url: `/products/p${p.id}.jpg`, alt: p.n, sort: 0 });
      const cols = p.cols.length ? p.cols : [""];
      const sizes = p.sz.length ? p.sz : [""];
      const combos = cols.flatMap((c) => sizes.map((z) => ({ c, z })));
      const base = Math.floor(p.stock / combos.length);
      let extra = p.stock % combos.length;
      const vp = (p.vp ?? {}) as Record<string, number>;
      await db.insert(s.variants).values(combos.map(({ c, z }) => {
        let stock = base + (extra > 0 ? 1 : 0);
        if (extra > 0) extra--;
        if ((p.out as string[]).includes(z)) stock = 0;
        return {
          productId: prod.id,
          color: c,
          size: z === "قياسي" ? "" : z,
          price: vp[z] ?? null,
          stock: p.stock === 0 ? 0 : Math.max(stock, (p.out as string[]).includes(z) ? 0 : 1),
        };
      }));
    }
    console.log(`✓ ${data.CATS.length} قسم و ${data.PRODUCTS.length} منتج`);
  }

  for (const [i, [name, fee]] of (data.PROVS as [string, number][]).entries()) {
    await db.insert(s.provinces)
      .values({ name, shippingFee: fee, deliveryDays: name === "بغداد" ? "1–2 يوم" : "2–3 أيام", sort: i })
      .onConflictDoNothing();
  }
  await db.insert(s.coupons)
    .values({ code: "WELCOME10", type: "percent", value: 10, minOrder: 30000 })
    .onConflictDoNothing();
  console.log("✓ المحافظات وكود الخصم WELCOME10");

  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 8) {
    console.log("⚠ ما انضاف مدير: حط ADMIN_PASSWORD (8 أحرف على الأقل) بملف البيئة.");
  } else {
    const hash = await bcrypt.hash(password, 12);
    await db.insert(s.admins).values({ username, passwordHash: hash }).onConflictDoNothing();
    console.log(`✓ حساب المدير: ${username}`);
  }
  await pool.end();
}

main().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
