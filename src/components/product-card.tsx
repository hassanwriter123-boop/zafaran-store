"use client";
import Link from "next/link";
import Image from "next/image";
import type { CardProduct } from "@/lib/data";
import { money } from "@/lib/money";
import { colorCss } from "@/lib/colors";
import { useCart } from "./cart-provider";
import { HeartIcon } from "./icons";
import { trackAddToCart } from "@/lib/track";

export function ProductCard({ p, priority }: { p: CardProduct; priority?: boolean }) {
  const { wish, toggleWish, add, toast } = useCart();
  const liked = wish.includes(p.id);
  const pct = p.was && p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;
  const multi = p.sizes.length > 1 || p.colors.length > 1;
  const low = p.stock > 0 && p.stock <= 5;

  return (
    <div className="card">
      <Link href={`/p/${p.id}`} className="im" aria-label={p.name}>
        <Image src={p.image} alt={p.name} width={600} height={750} sizes="(max-width:600px) 46vw, 210px" priority={priority} />
      </Link>
      {pct > 0 ? <span className="tag">-{pct}%</span> : low ? <span className="tag lo">باقي {p.stock}</span> : null}
      <button className={`heart${liked ? " on" : ""}`} aria-pressed={liked} aria-label={liked ? "إزالة من المفضلة" : "أضف إلى المفضلة"}
        onClick={() => { toggleWish(p.id); toast(liked ? "انشال من المفضلة" : "انضاف للمفضلة ♥"); }}>
        <HeartIcon />
      </button>
      <h3><Link href={`/p/${p.id}`} style={{ textDecoration: "none" }}>{p.name}</Link></h3>
      <div className="price">{p.maxPrice > p.price ? "من " : ""}{money(p.price)}{p.was ? <s>{money(p.was)}</s> : null}</div>
      <div className="dots">{p.colors.slice(0, 6).map((c) => <span key={c} style={{ background: colorCss(c) }} title={c} />)}</div>
      {p.stock === 0 ? (
        <button className="qadd" disabled>نفدت الكمية</button>
      ) : multi || !p.quickVariantId ? (
        <Link className="qadd" href={`/p/${p.id}`}>اختر {p.sizes.length > 1 ? (p.optionLabel || "المقاس") : "اللون"}</Link>
      ) : (
        <button className="qadd" onClick={() => {
          add({ variantId: p.quickVariantId!, productId: p.id, qty: 1, name: p.name, image: p.image, price: p.price, label: [p.colors[0], p.sizes[0]].filter(Boolean).join(" · ") });
          trackAddToCart({ id: p.id, name: p.name, price: p.price, qty: 1 });
          toast("انضاف للسلة ✓");
        }}>أضف للسلة</button>
      )}
    </div>
  );
}
