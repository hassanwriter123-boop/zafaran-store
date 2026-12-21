import type { MetadataRoute } from "next";
import { getCatalog, getCategories } from "@/lib/data";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, products] = await Promise.all([getCategories(), getCatalog()]);
  const pages = ["", "/shop", "/deals", "/about", "/contact", "/faq", "/returns", "/privacy", "/track"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.6 })),
    ...cats.map((c) => ({ url: `${SITE.url}/c/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${SITE.url}/p/${p.id}`, changeFrequency: "weekly" as const, priority: 0.7, images: [SITE.url + p.image] })),
  ];
}
