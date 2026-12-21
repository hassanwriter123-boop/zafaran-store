import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { getProvinces } from "@/lib/data";

export const metadata: Metadata = { title: "السلة", robots: { index: false } };

export default async function CartPage() {
  const provinces = (await getProvinces()).map((p) => ({ name: p.name, shippingFee: p.shippingFee }));
  return <section className="band"><div className="wrap"><CartView provinces={provinces} /></div></section>;
}
