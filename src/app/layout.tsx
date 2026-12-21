import type { Metadata, Viewport } from "next";
import { Cairo, Lalezar } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { SITE } from "@/lib/site";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });
const lalezar = Lalezar({ subsets: ["arabic", "latin"], weight: "400", variable: "--font-lalezar", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | كلشي تحتاجه بمكان واحد`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", locale: "ar_IQ", siteName: SITE.name, title: SITE.name, description: SITE.description },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.webmanifest",
  icons: { apple: "/icons/apple-icon.png" },
  appleWebApp: { capable: true, title: SITE.short, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#0a3325", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${lalezar.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
