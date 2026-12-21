import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import Link from "next/link";

export const metadata: Metadata = { title: "سياسة الخصوصية" };

export default function Privacy() {
  return (
    <PageShell title="سياسة الخصوصية">
      <ul>
        <li>نجمع الاسم ورقم الهاتف والعنوان فقط حتى نوصل طلبك ونتواصل وياك بخصوصه.</li>
        <li>ما نبيع ولا نشارك بياناتك ويا أي جهة، إلا شركة التوصيل اللي توصل طلبك.</li>
        <li>السلة والمفضلة تنحفظ على جهازك حتى تلكاها من ترجع.</li>
        <li>نستخدم أدوات إحصاء (مثل Google Analytics وMeta Pixel) حتى نفهم شلون يُستخدم الموقع ونحسّنه.</li>
        <li>تكدر تطلب حذف بياناتك بأي وقت عن طريق <Link href="/contact">صفحة التواصل</Link>.</li>
      </ul>
    </PageShell>
  );
}
