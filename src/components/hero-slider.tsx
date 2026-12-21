"use client";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "./icons";

export type Slide = {
  bg: string; circle: string; title: string; text: string;
  primary: [string, string]; secondary: [string, string];
  images: [string, string][]; badge: [string, string];
};

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const touched = useRef(0);
  const iRef = useRef(0);
  useEffect(() => { iRef.current = i; }, [i]);

  const go = useCallback((n: number) => {
    const el = ref.current;
    if (!el) return;
    const k = (n + slides.length) % slides.length;
    const first = el.children[0] as HTMLElement, target = el.children[k] as HTMLElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target.offsetLeft - first.offsetLeft, behavior: reduce ? "auto" : "smooth" });
    setI(k);
  }, [slides.length]);

  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden || Date.now() - touched.current < 12000 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      go(iRef.current + 1);
    }, 6500);
    return () => clearInterval(t);
  }, [go, slides.length]);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const k = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
    if (k !== i) setI(k);
  };
  const touch = () => { touched.current = Date.now(); };

  return (
    <section className="hero sl" aria-roledescription="carousel" aria-label="العروض الرئيسية" onPointerDown={touch} onWheel={touch}>
      <div className="slides" ref={ref} onScroll={onScroll}>
        {slides.map((s, k) => (
          <div key={k} className="slide band" style={{ backgroundColor: s.bg, ["--circ" as string]: s.circle }} aria-label={`${k + 1} من ${slides.length}`}>
            <div className="wrap">
              <div>
                {k === 0 ? <h1>{s.title}</h1> : <h2 className="h1">{s.title}</h2>}
                <p>{s.text}</p>
                <div className="acts">
                  <Link className="btn acc" href={s.primary[0]}>{s.primary[1]}</Link>
                  <Link className="btn ghost" href={s.secondary[0]}>{s.secondary[1]}</Link>
                </div>
              </div>
              <div className="art collage">
                {s.images.map(([src, alt], j) => (
                  <Image key={src} src={src} alt={alt} width={600} height={750} priority={k === 0 && j === 0}
                    sizes={j === 0 ? "(max-width:760px) 55vw, 30vw" : "(max-width:760px) 40vw, 22vw"} />
                ))}
                <span className="badge">{s.badge[0]}<small>{s.badge[1]}</small></span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="sctl">
        <button className="sarr" onClick={() => { touch(); go(i - 1); }} aria-label="الشريحة السابقة"><ChevronRight /></button>
        {slides.map((_, k) => (
          <button key={k} className={`sd${k === i ? " on" : ""}`} onClick={() => { touch(); go(k); }} aria-label={`الشريحة ${k + 1}`} aria-current={k === i}><span /></button>
        ))}
        <button className="sarr" onClick={() => { touch(); go(i + 1); }} aria-label="الشريحة التالية"><ChevronLeft /></button>
      </div>
    </section>
  );
}
