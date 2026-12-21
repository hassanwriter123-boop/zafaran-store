export const SITE = {
  name: "متجر الزعفران",
  short: "الزعفران",
  description:
    "متجر الزعفران: أحذية، ملابس، حقائب، نظارات، عطور، موبايلات وأدوات منزلية. توصيل لكل محافظات العراق والدفع عند الاستلام.",
  hours: "السبت – الخميس، 10 صباحاً – 10 مساءً",
  freeShippingOver: 100000,
  url: (process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, ""),
};

/** رقم التواصل يجي من لوحة التحكم (الإعدادات)، مو مكتوب بالكود */
export type Contact = { phone: string; wa: string; display: string };
export const NO_CONTACT: Contact = { phone: "", wa: "", display: "" };

export function toContact(phone: string | null | undefined): Contact {
  if (!phone || !/^07\d{9}$/.test(phone)) return NO_CONTACT;
  return { phone, wa: "964" + phone.slice(1), display: `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}` };
}

export const waLink = (wa: string, text?: string) =>
  `https://wa.me/${wa}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const STATUS_LABEL: Record<string, string> = {
  pending: "جديد",
  confirmed: "مؤكد",
  shipped: "قيد التوصيل",
  delivered: "تم التسليم",
  cancelled: "ملغي",
  returned: "مرتجع",
};

export const PAYMENT_LABEL: Record<string, string> = {
  cod: "الدفع عند الاستلام",
  zaincash: "زين كاش",
};
