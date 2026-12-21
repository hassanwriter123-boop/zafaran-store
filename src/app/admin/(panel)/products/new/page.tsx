import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "../product-form";

export const instant = false;

export default async function NewProduct() {
  await requireAdmin();
  const cats = await db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sort));
  return (
    <>
      <Link href="/admin/products" className="mut">← كل المنتجات</Link>
      <h1 style={{ marginTop: 8 }}>منتج جديد</h1>
      <ProductForm cats={cats} />
    </>
  );
}
