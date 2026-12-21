"use client";
import type { CardProduct } from "@/lib/data";
import { useCart } from "./cart-provider";
import { ProductRow } from "./product-row";

export function RecentRow({ catalog, exclude }: { catalog: CardProduct[]; exclude?: number }) {
  const { recent, ready } = useCart();
  if (!ready) return null;
  const items = recent.filter((id) => id !== exclude).map((id) => catalog.find((p) => p.id === id)).filter((p): p is CardProduct => !!p);
  return <ProductRow title="شاهدتها مؤخراً" items={items} />;
}
