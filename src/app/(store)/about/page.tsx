import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "من نحن", description: "متجر الزعفران متجر أونلاين عراقي يوصل لكل المحافظات والدفع عند الاستلام." };

export default function About() {
  return (
    <PageShell title="من نحن">
      <p>الزعفران متجر أونلاين عراقي يوصل لكل المحافظات. نختار منتجات موثوقة بأسعار واضحة، ونخلي تجربة الطلب سهلة من الموبايل.</p>
      <p>نوفر أحذية رياضية وأحذية كرة قدم، ملابس رجالية ونسائية وأطفال، حقائب ونظارات، عطور، موبايلات وأدوات للبيت، مع توصيل لكل المحافظات والدفع عند الاستلام.</p>
    </PageShell>
  );
}
