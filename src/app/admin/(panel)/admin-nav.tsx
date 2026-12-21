"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", n: "الرئيسية والتقارير" },
  { href: "/admin/orders", n: "الطلبات" },
  { href: "/admin/products", n: "المنتجات" },
  { href: "/admin/coupons", n: "أكواد الخصم" },
  { href: "/admin/settings", n: "التوصيل والإعدادات" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="anav" aria-label="أقسام لوحة التحكم">
      {LINKS.map((l) => {
        const on = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return <Link key={l.href} href={l.href} className={on ? "on" : undefined} aria-current={on ? "page" : undefined}>{l.n}</Link>;
      })}
    </nav>
  );
}
