import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products, provinces, productImages, settings, variants } from "@/db/schema";
import { toContact, type Contact } from "./site";

export type Variant = { id: number; color: string; size: string; price: number; stock: number };

export type CardProduct = {
  id: number;
  name: string;
  catSlug: string;
  catName: string;
  type: string;
  price: number;
  maxPrice: number;
  was: number | null;
  image: string;
  colors: string[];
  sizes: string[];
  optionLabel: string | null;
  stock: number;
  featured: boolean;
  quickVariantId: number | null;
};

export type ProductDetail = CardProduct & {
  description: string;
  images: { url: string; alt: string }[];
  variants: Variant[];
};

const uniq = (a: string[]) => [...new Set(a)];

function toCard(p: {
  id: number; name: string; type: string; price: number; comparePrice: number | null; optionLabel: string | null;
  featured: boolean; category: { slug: string; name: string };
  images: { url: string; alt: string }[];
  variants: { id: number; color: string; size: string; price: number | null; stock: number }[];
}): CardProduct & { _variants: Variant[] } {
  const vs = [...p.variants].sort((a, b) => a.id - b.id).map((v) => ({
    id: v.id, color: v.color, size: v.size, price: v.price ?? p.price, stock: v.stock,
  }));
  const prices = vs.length ? vs.map((v) => v.price) : [p.price];
  return {
    id: p.id,
    name: p.name,
    catSlug: p.category.slug,
    catName: p.category.name,
    type: p.type,
    price: Math.min(...prices),
    maxPrice: Math.max(...prices),
    was: p.comparePrice,
    image: p.images[0]?.url ?? "/products/placeholder.svg",
    colors: uniq(vs.map((v) => v.color).filter(Boolean)),
    sizes: uniq(vs.map((v) => v.size).filter(Boolean)),
    optionLabel: p.optionLabel,
    stock: vs.reduce((s, v) => s + v.stock, 0),
    featured: p.featured,
    quickVariantId: vs.length === 1 ? vs[0].id : null,
    _variants: vs,
  };
}

export async function getCategories() {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  return db.select().from(categories).orderBy(asc(categories.sort));
}

export async function getCatalog(): Promise<CardProduct[]> {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  const rows = await db.query.products.findMany({
    where: eq(products.active, true),
    orderBy: desc(products.id),
    with: {
      category: { columns: { slug: true, name: true } },
      images: { columns: { url: true, alt: true }, orderBy: asc(productImages.sort), limit: 1 },
      variants: { columns: { id: true, color: true, size: true, price: true, stock: true }, orderBy: asc(variants.id) },
    },
  });
  return rows.map((r) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _variants, ...card } = toCard(r);
    return card;
  });
}

export async function getProduct(id: number): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  if (!Number.isInteger(id) || id <= 0) return null;
  const r = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      category: { columns: { slug: true, name: true } },
      images: { columns: { url: true, alt: true }, orderBy: asc(productImages.sort) },
      variants: { columns: { id: true, color: true, size: true, price: true, stock: true }, orderBy: asc(variants.id) },
    },
  });
  if (!r || !r.active) return null;
  const { _variants, ...card } = toCard(r);
  return { ...card, description: r.description, images: r.images, variants: _variants };
}

/** رقم واتساب المتجر من الإعدادات (فارغ إذا ما انحط) */
export async function getContact(): Promise<Contact> {
  "use cache";
  cacheLife("days");
  cacheTag("settings");
  const row = await db.query.settings.findFirst({ where: eq(settings.key, "whatsapp") });
  return toContact(row?.value);
}

export async function getProvinces() {
  "use cache";
  cacheLife("days");
  cacheTag("catalog");
  return db.select().from(provinces).orderBy(asc(provinces.sort));
}
