import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, productImages, products, variants } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "../product-form";

export const instant = false;

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [cats, p] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sort)),
    db.query.products.findFirst({
      where: eq(products.id, Number(id) || 0),
      with: { images: { orderBy: asc(productImages.sort) }, variants: { orderBy: asc(variants.id) } },
    }),
  ]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/products" className="mut">← كل المنتجات</Link>
      <h1 style={{ marginTop: 8 }}>تعديل: {p.name}</h1>
      {sp.created && <p className="alert ok">انضاف المنتج ✓</p>}
      {sp.saved && <p className="alert ok">انحفظت التعديلات ✓ وتحدّث المتجر</p>}
      <ProductForm key={`${p.id}-${p.variants.map((v) => v.id).join(".")}-${p.images.map((i) => i.id).join(".")}`} cats={cats} product={p} />
    </>
  );
}
