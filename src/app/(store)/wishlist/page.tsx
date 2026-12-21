import type { Metadata } from "next";
import { WishlistView } from "@/components/wishlist-view";
import { getCatalog } from "@/lib/data";

export const metadata: Metadata = { title: "المفضلة", robots: { index: false } };

export default async function WishlistPage() {
  const catalog = await getCatalog();
  return (
    <section className="band"><div className="wrap">
      <h1 style={{ fontSize: "clamp(30px,4vw,44px)" }}>المفضلة</h1>
      <WishlistView catalog={catalog} />
    </div></section>
  );
}
