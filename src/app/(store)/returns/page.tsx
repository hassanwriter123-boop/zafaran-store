import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "سياسة الإرجاع والتبديل", description: "تبديل أو إرجاع خلال 7 أيام من الاستلام." };

export default function Returns() {
  return (
    <PageShell title="سياسة الإرجاع والتبديل">
      <ul>
        <li>يمكن تبديل أو إرجاع المنتج خلال 7 أيام من الاستلام.</li>
        <li>يجب أن يكون المنتج بحالته الأصلية مع التاكات وغير مستخدم.</li>
        <li>التبديل بسبب المقاس: يتحمل الزبون أجور التوصيل فقط.</li>
        <li>إذا وصل المنتج تالف أو غلط: التبديل مجاناً بالكامل.</li>
        <li>الإكسسوارات المستعملة والملابس الداخلية غير قابلة للإرجاع.</li>
      </ul>
    </PageShell>
  );
}
