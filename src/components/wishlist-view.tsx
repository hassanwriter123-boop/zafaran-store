"use client";
import Link from "next/link";
import type { CardProduct } from "@/lib/data";
import { useCart } from "./cart-provider";
import { ProductCard } from "./product-card";

export function WishlistView({ catalog }: { catalog: CardProduct[] }) {
  const { wish, ready } = useCart();
  if (!ready) return <div className="loading-box">جاري التحميل…</div>;
  const items = wish.map((id) => catalog.find((p) => p.id === id)).filter((p): p is CardProduct => !!p);
  if (!items.length) return <div className="empty"><h2>المفضلة فارغة</h2><p className="mut">اضغط ♡ على أي منتج حتى تحفظه هنا.</p><Link className="btn acc" href="/shop">تصفح المنتجات</Link></div>;
  return <div className="pgrid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
