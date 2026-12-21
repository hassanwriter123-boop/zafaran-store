"use client";
import Link from "next/link";
import { useRef } from "react";
import type { CardProduct } from "@/lib/data";
import { ProductCard } from "./product-card";
import { ChevronLeft, ChevronRight } from "./icons";

export function ProductRow({ title, href, items, flush }: { title: string; href?: string; items: CardProduct[]; flush?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  if (!items.length) return null;
  // في الواجهة العربية (RTL): "التالي" يمرر لليسار
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: -dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="band" style={flush ? undefined : { paddingTop: 0 }}>
      <div className="wrap">
        <div className="sechd">
          <h2>{title}</h2>
          <div className="rctl">
            {href && <Link href={href} className="btn ghost">عرض الكل</Link>}
            <button className="arr" onClick={() => scroll(-1)} aria-label="السابق"><ChevronRight /></button>
            <button className="arr" onClick={() => scroll(1)} aria-label="التالي"><ChevronLeft /></button>
          </div>
        </div>
        <div className="hrow" ref={ref} tabIndex={0} aria-label={title}
          onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); scroll(e.key === "ArrowLeft" ? 1 : -1); } }}>
          {items.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </div>
    </section>
  );
}
