"use client";
import { useState } from "react";
import { waLink } from "@/lib/site";

export function ContactForm({ wa }: { wa: string }) {
  const [n, setN] = useState("");
  const [m, setM] = useState("");
  return (
    <form className="form" style={{ gridTemplateColumns: "minmax(0,1fr)" }}
      onSubmit={(e) => { e.preventDefault(); window.open(waLink(wa, `السلام عليكم، آني ${n}\n${m}`), "_blank", "noopener"); }}>
      <label>الاسم<input className="in" value={n} onChange={(e) => setN(e.target.value)} required /></label>
      <label>رسالتك<textarea className="in" rows={3} value={m} onChange={(e) => setM(e.target.value)} required /></label>
      <button className="btn">إرسال عبر واتساب</button>
    </form>
  );
}
