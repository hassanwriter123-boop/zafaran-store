import Link from "next/link";
import { LogoMark, WhatsAppIcon } from "./icons";
import { SITE, waLink, type Contact } from "@/lib/site";

export function Footer({ contact }: { contact: Contact }) {
  return (
    <footer className="band">
      <div className="wrap">
        <div>
          <div className="logo"><LogoMark />الزعفران</div>
          <p style={{ opacity: 0.8 }}>أحذية، ملابس، حقائب، عطور، موبايلات وكلشي تحتاجه بمكان واحد، يوصل لباب بيتك بكل محافظات العراق.</p>
          <div className="pay-b"><span>الدفع عند الاستلام</span><span>زين كاش</span></div>
        </div>
        <div>
          <h4>الأقسام</h4>
          <Link href="/c/shoes">أحذية رياضية</Link><Link href="/c/boots">أحذية كرة قدم</Link><Link href="/c/men">رجالي</Link>
          <Link href="/c/women">نسائي</Link><Link href="/c/kids">أطفال</Link><Link href="/c/tech">موبايلات</Link>
          <Link href="/c/perfume">عطور</Link><Link href="/c/home">البيت والمطبخ</Link>
        </div>
        <div>
          <h4>المساعدة</h4>
          <Link href="/track">تتبع طلبك</Link><Link href="/faq">الأسئلة الشائعة</Link><Link href="/returns">سياسة الإرجاع والتبديل</Link>
          <Link href="/privacy">سياسة الخصوصية</Link><Link href="/about">من نحن</Link>
        </div>
        <div>
          <h4>تواصل معنا</h4>
          {contact.wa && <a className="fwa-l" href={waLink(contact.wa)} target="_blank" rel="noopener"><WhatsAppIcon width={20} height={20} fill="currentColor" /><span dir="ltr">{contact.display}</span></a>}
          <p style={{ opacity: 0.8, margin: "6px 0" }}>{contact.wa && <>واتساب واتصال<br /></>}{SITE.hours}</p>
          <Link href="/contact">صفحة التواصل</Link>
        </div>
      </div>
      <div className="wrap fbot">
        <span>© 2026 متجر الزعفران. جميع الحقوق محفوظة.</span>
        <span>بعض الصور عليها شعارات متاجر أو ماركات أخرى.</span>
      </div>
    </footer>
  );
}

export function WhatsAppFloat({ wa }: { wa: string }) {
  return (
    <a className="fwa" href={waLink(wa)} target="_blank" rel="noopener" aria-label="راسلنا على واتساب" title="راسلنا على واتساب">
      <WhatsAppIcon />
    </a>
  );
}
