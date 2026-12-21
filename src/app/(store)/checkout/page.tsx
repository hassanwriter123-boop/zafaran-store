import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout-view";
import { getProvinces } from "@/lib/data";

export const metadata: Metadata = { title: "إتمام الطلب", robots: { index: false } };

export default async function CheckoutPage() {
  const provinces = (await getProvinces()).map((p) => ({ name: p.name, shippingFee: p.shippingFee, deliveryDays: p.deliveryDays }));
  return <section className="band"><div className="wrap"><CheckoutView provinces={provinces} /></div></section>;
}
