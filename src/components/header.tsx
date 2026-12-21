"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "./cart-provider";
import { CartIcon, HeartIcon, LogoMark } from "./icons";
import { money } from "@/lib/money";

export type SearchItem = { id: number; name: string; catName: string; price: number; image: string };

export function Header({ items }: { items: SearchItem[] }) {
  const { count, wish, ready } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);

  const matches = useMemo(() => {
    const v = q.trim();
    if (!v) return [];
    return items.filter((p) => p.name.includes(v) || p.catName.includes(v)).slice(0, 6);
  }, [q, items]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, []);

  const go = (e?: React.FormEvent) => {
    e?.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
  };

  return (
    <div className="hd">
      <Link className="logo" href="/" aria-label="متجر الزعفران - الرئيسية"><LogoMark />الزعفران</Link>
      <form className="srch" role="search" ref={box} onSubmit={go}>
        <input
          type="search" value={q} autoComplete="off" aria-label="بحث"
          placeholder="ابحث عن حذاء، كاب، موبايل…"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        {open && q.trim() && (
          <div className="sugg">
            {matches.length ? (
              <>
                {matches.map((p) => (
                  <Link key={p.id} href={`/p/${p.id}`} onClick={() => setOpen(false)}>
                    <Image src={p.image} alt="" width={44} height={55} />
                    <span>{p.name}</span><b>{money(p.price)}</b>
                  </Link>
                ))}
                <a className="all" href={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={go}>عرض كل النتائج</a>
              </>
            ) : <p>ما لكينا نتائج لـ «{q}»</p>}
          </div>
        )}
      </form>
      <Link className="ico" href="/wishlist" aria-label="المفضلة"><HeartIcon /><i>{ready ? wish.length : 0}</i></Link>
      <Link className="ico" href="/cart" aria-label="السلة"><CartIcon /><i>{ready ? count : 0}</i></Link>
    </div>
  );
}
