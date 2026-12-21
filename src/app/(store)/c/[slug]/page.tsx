import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Catalog } from "@/components/catalog";
import { getCatalog, getCategories } from "@/lib/data";

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = (await getCategories()).find((x) => x.slug === slug);
  if (!c) return { title: "القسم غير موجود" };
  return {
    title: c.name,
    description: `تسوق ${c.name} من متجر الزعفران بأفضل الأسعار، توصيل لكل محافظات العراق والدفع عند الاستلام.`,
    alternates: { canonical: `/c/${c.slug}` },
    openGraph: { images: c.image ? [{ url: c.image }] : undefined },
  };
}

async function CategoryContent({ params }: { params: PageProps<"/c/[slug]">["params"] }) {
  const { slug } = await params;
  const [cats, catalog] = await Promise.all([getCategories(), getCatalog()]);
  const c = cats.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <Catalog
      products={catalog.filter((p) => p.catSlug === slug)}
      title={c.name}
      image={c.image}
      crumbs={[{ href: "/", n: "الرئيسية" }, { href: `/c/${c.slug}`, n: c.name }]}
    />
  );
}

export default function CategoryPage(props: PageProps<"/c/[slug]">) {
  return (
    <Suspense fallback={<div className="loading-box">جاري التحميل…</div>}>
      <CategoryContent params={props.params} />
    </Suspense>
  );
}
