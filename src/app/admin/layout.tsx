import type { Metadata } from "next";

/* لوحة التحكم تنضاف للشاشة الرئيسية بالموبايل كتطبيق مستقل اسمه «إدارة الزعفران» */
export const metadata: Metadata = {
  manifest: "/admin.webmanifest",
  icons: { apple: "/icons/admin-apple.png" },
  appleWebApp: { capable: true, title: "إدارة الزعفران", statusBarStyle: "default" },
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return children;
}
