"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart-provider";
import { BoxIcon, CartIcon, GridIcon, HomeIcon } from "./icons";

type Cat = { slug: string; name: string };

export function CatNavLinks({ cats, active }: { cats: Cat[]; active?: string }) {
  const items = [{ href: "/", n: "الرئيسية" }, { href: "/deals", n: "عروض اليوم" }, { href: "/shop", n: "كل المنتجات" },
    ...cats.map((c) => ({ href: `/c/${c.slug}`, n: c.name }))];
  return (
    <nav className="cats" aria-label="الأقسام">
      {items.map((i) => <Link key={i.href} href={i.href} className={active === i.href ? "on" : undefined}>{i.n}</Link>)}
    </nav>
  );
}

export function CatNav({ cats }: { cats: Cat[] }) {
  const path = usePathname();
  return <CatNavLinks cats={cats} active={path} />;
}

export function BottomNavLinks({ active }: { active?: string }) {
  const { count, ready } = useCart();
  const on = (h: string) => (active === h ? "on" : undefined);
  return (
    <nav className="bnav" aria-label="تنقل سريع">
      <Link href="/" className={on("/")}><HomeIcon />الرئيسية</Link>
      <Link href="/shop" className={on("/shop")}><GridIcon />المنتجات</Link>
      <Link href="/cart" className={on("/cart")}><CartIcon /><i>{ready ? count : 0}</i>السلة</Link>
      <Link href="/track" className={on("/track")}><BoxIcon />طلباتي</Link>
    </nav>
  );
}

export function BottomNav() {
  const path = usePathname();
  const active = path.startsWith("/c/") || path === "/deals" ? "/shop" : path;
  return <BottomNavLinks active={active} />;
}
