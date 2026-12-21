import "server-only";
import { getContact } from "./data";
import { SITE } from "./site";

/* إشعار الطلب الجديد على واتساب المتجر عبر CallMeBot (مجاني).
   التفعيل: سجّل رقمك بـ CallMeBot وحط CALLMEBOT_APIKEY بملف البيئة.
   الرقم نفسه ينقرا من لوحة التحكم (الإعدادات). */
export async function notifyNewOrder(o: { number: string; customerName: string; phone: string; province: string; total: number; items: { name: string; label: string; qty: number }[] }) {
  const key = process.env.CALLMEBOT_APIKEY;
  const text = `🛒 طلب جديد ${o.number}\n${o.customerName} — ${o.phone}\n${o.province}\n` +
    o.items.map((i) => `• ${i.name}${i.label ? ` (${i.label})` : ""} ×${i.qty}`).join("\n") +
    `\nالمجموع: ${o.total.toLocaleString("en-US")} د.ع\n${SITE.url}/admin/orders`;
  const hook = process.env.ORDER_WEBHOOK_URL;
  try {
    const { wa } = key ? await getContact() : { wa: "" };
    if (key && wa) {
      await fetch(`https://api.callmebot.com/whatsapp.php?phone=${wa}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(8000) });
    }
    if (hook) {
      await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, order: o }), signal: AbortSignal.timeout(8000) });
    }
  } catch (e) {
    console.error("notifyNewOrder failed", e);
  }
}
