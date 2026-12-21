import type { Metadata } from "next";
import { LogoMark } from "@/components/icons";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "دخول لوحة التحكم", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--soft)", padding: 16 }}>
      <div className="card-b" style={{ width: "min(420px,100%)" }}>
        <div className="logo" style={{ marginBottom: 12 }}><LogoMark />الزعفران</div>
        <h1 style={{ fontSize: 28 }}>لوحة التحكم</h1>
        <LoginForm />
      </div>
    </main>
  );
}
