"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

export type CartLine = {
  variantId: number;
  productId: number;
  qty: number;
  name: string;
  image: string;
  price: number;
  label: string;
};

type Ctx = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  add: (l: CartLine) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  replace: (lines: CartLine[]) => void;
  clear: () => void;
  wish: number[];
  toggleWish: (id: number) => void;
  recent: number[];
  pushRecent: (id: number) => void;
  toast: (msg: string) => void;
};

const CartCtx = createContext<Ctx | null>(null);
const read = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wish, setWish] = useState<number[]>([]);
  const [recent, setRecent] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(read<CartLine[]>("zf-cart", []).filter((l) => l && l.variantId && l.qty > 0));
    setWish(read<number[]>("zf-wish", []));
    setRecent(read<number[]>("zf-recent", []));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "zf-cart") setLines(read("zf-cart", []));
      if (e.key === "zf-wish") setWish(read("zf-wish", []));
    };
    addEventListener("storage", onStorage);
    return () => removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem("zf-cart", JSON.stringify(lines)); }, [lines, ready]);
  useEffect(() => { if (ready) localStorage.setItem("zf-wish", JSON.stringify(wish)); }, [wish, ready]);
  useEffect(() => { if (ready) localStorage.setItem("zf-recent", JSON.stringify(recent)); }, [recent, ready]);

  const toast = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2200);
  }, []);

  const value = useMemo<Ctx>(() => ({
    lines,
    ready,
    count: lines.reduce((s, l) => s + l.qty, 0),
    add: (l) => setLines((cur) => {
      const ex = cur.find((x) => x.variantId === l.variantId);
      return ex ? cur.map((x) => (x.variantId === l.variantId ? { ...x, qty: Math.min(x.qty + l.qty, 99) } : x)) : [...cur, l];
    }),
    setQty: (id, qty) => setLines((cur) => cur.map((x) => (x.variantId === id ? { ...x, qty: Math.max(1, Math.min(qty, 99)) } : x))),
    remove: (id) => setLines((cur) => cur.filter((x) => x.variantId !== id)),
    replace: (ls) => setLines(ls),
    clear: () => setLines([]),
    wish,
    toggleWish: (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    recent,
    pushRecent: (id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 12)),
    toast,
  }), [lines, ready, wish, recent, toast]);

  return (
    <CartCtx.Provider value={value}>
      {children}
      <div className={`toast${msg ? " on" : ""}`} role="status" aria-live="polite">{msg}</div>
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
