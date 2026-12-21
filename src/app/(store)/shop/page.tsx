import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/catalog";
import { getCatalog } from "@/lib/data";

export const metadata: Metadata = { title: "كل المنتجات", description: "تصفح كل منتجات متجر الزعفران: أحذية، ملابس، حقائب، عطور، موبايلات وأكثر.", alternates: { canonical: "/shop" } };

async function Results({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const products = await getCatalog();
  return <Catalog key={q} products={products} title="كل المنتجات" initialQ={q} crumbs={[{ href: "/", n: "الرئيسية" }, { href: "/shop", n: "كل المنتجات" }]} />;
}

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <Suspense fallback={<div className="loading-box">جاري التحميل…</div>}>
      <Results searchParams={props.searchParams} />
    </Suspense>
  );
}
