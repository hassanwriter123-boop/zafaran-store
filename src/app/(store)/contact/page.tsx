import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { ContactForm } from "@/components/contact-form";
import Link from "next/link";
import { getContact } from "@/lib/data";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = { title: "تواصل معنا", description: "تواصل ويا متجر الزعفران على واتساب، وتابع طلبك أونلاين." };

export default async function Contact() {
  const c = await getContact();
  return (
    <PageShell title="تواصل معنا">
      <div className="pages">
        {c.wa ? (
          <div>
            <h3>واتساب واتصال</h3>
            <p dir="ltr" style={{ textAlign: "right", fontSize: 22, fontWeight: 700 }}>{c.display}</p>
            <a className="btn wa" target="_blank" rel="noopener" href={waLink(c.wa)}>مراسلة على واتساب</a>
          </div>
        ) : (
          <div><h3>تتبع طلبك</h3><p>تكدر تتابع حالة طلبك برقم الطلب ورقم تلفونك.</p><Link className="btn" href="/track">تتبع طلبك</Link></div>
        )}
        <div><h3>ساعات العمل</h3><p>{SITE.hours}</p></div>
        {c.wa && <div><h3>أرسل رسالة</h3><ContactForm wa={c.wa} /></div>}
      </div>
    </PageShell>
  );
}
