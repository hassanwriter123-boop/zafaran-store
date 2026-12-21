import Link from "next/link";
import Image from "next/image";
import { HeroSlider, type Slide } from "@/components/hero-slider";
import { ProductCard } from "@/components/product-card";
import { ProductRow } from "@/components/product-row";
import { RecentRow } from "@/components/recent-row";
import { CashIcon, ChatIcon, ReturnIcon, TruckIcon } from "@/components/icons";
import { getCatalog, getCategories, getContact, getProvinces } from "@/lib/data";
import { SITE } from "@/lib/site";

const SLIDES: Slide[] = [
  {
    bg: "#0f4a35", circle: "#6f3c96", title: "ستايلك من راسك لحد رجلك",
    text: "أحذية، ملابس، حقائب، نظارات، عطور وأدوات للبيت والأطفال، كلها بمكان واحد. اطلب أونلاين أو على واتساب وادفع عند الاستلام بكل المحافظات.",
    primary: ["/shop", "تسوق الآن"], secondary: ["/deals", "العروض"],
    images: [["/products/p109.jpg", "حذاء كرة قدم أبيض وذهبي"], ["/products/p246.jpg", "حقيبة يد"], ["/products/p235.jpg", "فستان دانتيل أزرق"]],
    badge: ["-30%", "عروض"],
  },
  {
    bg: "#13261d", circle: "#0f6b47", title: "أحدث الموبايلات",
    text: "آيفون وسامسونج بكل الألوان والسعات. اختر السعة وشوف السعر مباشرة، والدفع عند الاستلام.",
    primary: ["/c/tech", "تسوق الموبايلات"], secondary: ["/deals", "عروض اليوم"],
    images: [["/products/p302.jpg", "آيفون برو ماكس بأربع ألوان"], ["/products/p301.jpg", "سامسونج جالكسي ألترا"], ["/products/p2.jpg", "سماعة رأس لاسلكية"]],
    badge: ["جديد", "وصل"],
  },
  {
    bg: "#4b2a6b", circle: "#f2b33d", title: "عطور تليق بيك",
    text: "عطور عربية وعالمية بثبات طويل، هدية مثالية لكل مناسبة.",
    primary: ["/c/perfume", "تسوق العطور"], secondary: ["/c/bags", "الحقائب"],
    images: [["/products/p262.jpg", "عطر تاج"], ["/products/p266.jpg", "عطر أمور"], ["/products/p263.jpg", "عطر المثير"]],
    badge: ["هدية", "مثالية"],
  },
];

const PROMOS = [
  { href: "/c/boots", t: "أحذية كرة القدم", d: "موديلات للملاعب العشبية بكل المقاسات", img: "/products/p109.jpg", bg: "#0f4a35" },
  { href: "/c/perfume", t: "عطور تليق بيك", d: "عربية وعالمية بثبات طويل", img: "/products/p266.jpg", bg: "#4b2a6b" },
  { href: "/c/tech", t: "أحدث الموبايلات", d: "آيفون وسامسونج بكل السعات", img: "/products/p302.jpg", bg: "#13261d" },
];

export default async function Home() {
  const [cats, catalog, provs, contact] = await Promise.all([getCategories(), getCatalog(), getProvinces(), getContact()]);
  const count = (slug: string) => catalog.filter((p) => p.catSlug === slug).length;
  const featured = catalog.filter((p) => p.featured).slice(0, 12);
  const byCat = (...slugs: string[]) => catalog.filter((p) => slugs.includes(p.catSlug));
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Store", name: SITE.name, url: SITE.url,
    ...(contact.wa ? { telephone: "+" + contact.wa } : {}), areaServed: "IQ", currenciesAccepted: "IQD", paymentAccepted: "Cash on delivery, Zain Cash",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HeroSlider slides={SLIDES} />
      <section className="band trustb" style={{ paddingBlock: 8 }}>
        <div className="wrap trust">
          <div><TruckIcon />توصيل لـ {provs.length} محافظة خلال 1–3 أيام</div>
          <div><CashIcon />الدفع نقداً عند الاستلام</div>
          <div><ReturnIcon />تبديل وإرجاع خلال 7 أيام</div>
          <div><ChatIcon />دعم مباشر على واتساب</div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>تسوق حسب القسم</h2>
          <div className="cgrid">
            {cats.map((c) => (
              <Link key={c.slug} href={`/c/${c.slug}`}>
                <Image src={c.image || "/products/placeholder.svg"} alt="" width={240} height={240} sizes="120px" />
                <span>{c.name}</span>
                <span className="mut" style={{ fontWeight: 400, fontSize: 14 }}>{count(c.slug)} منتج</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sechd"><h2>وصلنا جديد</h2><Link href="/shop" className="btn ghost">عرض الكل</Link></div>
          <div className="pgrid">{featured.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 2} />)}</div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap promos">
          {PROMOS.map((x) => (
            <Link key={x.href} className="promo" href={x.href} style={{ background: x.bg }}>
              <div><b>{x.t}</b><span>{x.d}</span><em>تسوق الآن</em></div>
              <Image src={x.img} alt="" width={600} height={750} sizes="(max-width:700px) 45vw, 15vw" />
            </Link>
          ))}
        </div>
      </section>
      <ProductRow title="أحذية رياضية" href="/c/shoes" items={byCat("shoes")} />
      <ProductRow title="للأطفال" href="/c/kids" items={byCat("kids", "toys")} />
      <ProductRow title="حقائب ونظارات" href="/c/bags" items={byCat("bags", "glasses")} />
      <section className="offer band">
        <div className="wrap">
          <div><h2 style={{ color: "#fff" }}>خصم 10% على أول طلب</h2><p style={{ margin: 0, opacity: 0.85 }}>استخدم الكود عند الدفع، للطلبات فوق 30,000 د.ع</p></div>
          <code>WELCOME10</code>
        </div>
      </section>
      <div style={{ height: "clamp(28px,4vw,60px)" }} />
      <ProductRow title="البيت والمطبخ" href="/c/home" items={byCat("home")} />
      <RecentRow catalog={catalog} />
    </>
  );
}
