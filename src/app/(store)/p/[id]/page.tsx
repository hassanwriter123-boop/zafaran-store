import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductView } from "@/components/product-view";
import { ProductRow } from "@/components/product-row";
import { RecentRow } from "@/components/recent-row";
import { getCatalog, getContact, getProduct } from "@/lib/data";
import { SITE } from "@/lib/site";

export async function generateStaticParams() {
  return (await getCatalog()).map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: PageProps<"/p/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = await getProduct(Number(id));
  if (!p) return { title: "المنتج غير موجود", robots: { index: false } };
  const desc = `${p.name} بسعر ${p.price.toLocaleString("en-US")} د.ع. ${p.description}`.slice(0, 160);
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/p/${p.id}` },
    openGraph: { title: p.name, description: desc, images: [{ url: p.image, width: 600, height: 750, alt: p.name }] },
  };
}

async function ProductContent({ params }: { params: PageProps<"/p/[id]">["params"] }) {
  const { id } = await params;
  const p = await getProduct(Number(id));
  if (!p) notFound();
  const [catalog, contact] = await Promise.all([getCatalog(), getContact()]);
  const related = catalog.filter((x) => x.catSlug === p.catSlug && x.id !== p.id).slice(0, 8);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images.map((i) => SITE.url + i.url),
    category: p.catName,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "IQD",
      lowPrice: p.price,
      highPrice: p.maxPrice,
      offerCount: p.variants.length,
      availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`,
      url: `${SITE.url}/p/${p.id}`,
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="band"><div className="wrap"><ProductView p={p} wa={contact.wa} /></div></section>
      <ProductRow title="قد يعجبك أيضاً" href={`/c/${p.catSlug}`} items={related} />
      <RecentRow catalog={catalog} exclude={p.id} />
    </>
  );
}

export default function ProductPage(props: PageProps<"/p/[id]">) {
  return (
    <Suspense fallback={<div className="loading-box">جاري التحميل…</div>}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}
