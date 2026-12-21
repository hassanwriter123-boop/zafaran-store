import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "الأسئلة الشائعة", description: "أجور ومدة التوصيل، الدفع، المقاسات، الضمان والطلب كضيف." };

const FAQ: [string, string][] = [
  ["شكد يستغرق التوصيل؟", "بغداد خلال 24–48 ساعة، وباقي المحافظات 2–3 أيام عمل."],
  ["شكد أجور التوصيل؟", "بغداد 5,000 د.ع وباقي المحافظات 8,000 د.ع، ومجاني للطلبات فوق 100,000 د.ع."],
  ["هل أكدر أفحص الطلب قبل الدفع؟", "نعم، تكدر تشوف المنتج وتقيسه أمام المندوب قبل الدفع."],
  ["شلون أعرف مقاسي؟", "صفحات الأحذية بيها دليل مقاسات، وتكدر تراسلنا على واتساب ونساعدك."],
  ["هل الأجهزة عليها ضمان؟", "الإلكترونيات عليها ضمان حسب المنتج، راسلنا على واتساب حتى نأكدلك الموديل والضمان قبل الطلب."],
  ["هل لازم أسوي حساب؟", "لا، تكدر تطلب كضيف بالاسم ورقم الهاتف فقط، وتتابع طلبك من صفحة «تتبع طلبك»."],
];

export default function Faq() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <PageShell title="الأسئلة الشائعة">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </PageShell>
  );
}
