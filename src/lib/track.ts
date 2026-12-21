"use client";
type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };

export function trackAddToCart(item: { id: number; name: string; price: number; qty: number }) {
  const w = window as W;
  w.gtag?.("event", "add_to_cart", { currency: "IQD", value: item.price * item.qty, items: [{ item_id: String(item.id), item_name: item.name, price: item.price, quantity: item.qty }] });
  w.fbq?.("track", "AddToCart", { currency: "IQD", value: item.price * item.qty, content_ids: [String(item.id)], content_type: "product" });
}

export function trackPurchase(order: { number: string; total: number }) {
  const w = window as W;
  w.gtag?.("event", "purchase", { transaction_id: order.number, currency: "IQD", value: order.total });
  w.fbq?.("track", "Purchase", { currency: "IQD", value: order.total });
}

export function trackViewItem(item: { id: number; name: string; price: number }) {
  const w = window as W;
  w.gtag?.("event", "view_item", { currency: "IQD", value: item.price, items: [{ item_id: String(item.id), item_name: item.name, price: item.price }] });
  w.fbq?.("track", "ViewContent", { currency: "IQD", value: item.price, content_ids: [String(item.id)], content_type: "product" });
}
