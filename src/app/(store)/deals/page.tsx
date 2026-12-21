import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { getCatalog } from "@/lib/data";

export const metadata: Metadata = { title: "عروض اليوم", description: "كل المنتجات المخفضة بمتجر الزعفران.", alternates: { canonical: "/deals" } };

export default async function DealsPage() {
  const products = (await getCatalog()).filter((p) => p.was && p.was > p.price);
  return <Catalog products={products} title="عروض اليوم" crumbs={[{ href: "/", n: "الرئيسية" }, { href: "/deals", n: "عروض اليوم" }]} />;
}
