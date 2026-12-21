import { Suspense } from "react";
import { CartProvider } from "@/components/cart-provider";
import { Header } from "@/components/header";
import { BottomNav, BottomNavLinks, CatNav, CatNavLinks } from "@/components/nav";
import { Footer, WhatsAppFloat } from "@/components/footer";
import { getCatalog, getCategories, getContact } from "@/lib/data";
import { waLink } from "@/lib/site";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [cats, catalog, contact] = await Promise.all([getCategories(), getCatalog(), getContact()]);
  const nav = cats.map((c) => ({ slug: c.slug, name: c.name }));
  const items = catalog.map((p) => ({ id: p.id, name: p.name, catName: p.catName, price: p.price, image: p.image }));
  return (
    <CartProvider>
      <a href="#main" className="skip">تخطَّ إلى المحتوى</a>
      <div className="top">
        <span className="hm">توصيل لكل المحافظات · </span>الدفع عند الاستلام
        {contact.wa && <> · واتساب{" "}
          <a href={waLink(contact.wa)} target="_blank" rel="noopener" dir="ltr" style={{ color: "inherit", fontWeight: 700, whiteSpace: "nowrap" }}>{contact.display}</a></>}
      </div>
      <header>
        <Header items={items} />
        <Suspense fallback={<CatNavLinks cats={nav} />}><CatNav cats={nav} /></Suspense>
      </header>
      <main id="main">{children}</main>
      <Footer contact={contact} />
      <Suspense fallback={<BottomNavLinks />}><BottomNav /></Suspense>
      {contact.wa && <WhatsAppFloat wa={contact.wa} />}
    </CartProvider>
  );
}
