import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoMark } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: "لوحة التحكم", robots: { index: false, follow: false } };
export const instant = false;

async function Who() {
  const a = await requireAdmin();
  return <span className="who" style={{ opacity: 0.7, fontSize: 14, padding: "0 12px" }}>مرحباً {a.username}</span>;
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="adm">
      <aside>
        <Link href="/admin" className="logo"><LogoMark />الزعفران</Link>
        <Suspense fallback={null}><AdminNav /></Suspense>
        <div style={{ marginTop: "auto" }} />
        <Link href="/" target="_blank" className="tostore">عرض المتجر ↗</Link>
        <Suspense fallback={null}><Who /></Suspense>
        <form action={logout}><button>تسجيل الخروج</button></form>
      </aside>
      <main>
        <Suspense fallback={<div className="loading-box">جاري التحميل…</div>}>{children}</Suspense>
      </main>
    </div>
  );
}
