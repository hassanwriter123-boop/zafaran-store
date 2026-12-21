import Link from "next/link";
import Image from "next/image";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { categories, productImages, products, variants } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/money";
import { toggleProduct } from "../../actions";

export const instant = false;

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const c = typeof sp.c === "string" ? sp.c : "";
  const low = sp.low === "1";
  const [cats, rows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sort)),
    db.query.products.findMany({
      orderBy: desc(products.id),
      with: { category: true, images: { orderBy: asc(productImages.sort), limit: 1 }, variants: { orderBy: asc(variants.id) } },
    }),
  ]);
  const list = rows.filter((p) =>
    (!q || p.name.includes(q)) && (!c || p.category.slug === c) && (!low || p.variants.some((v) => v.stock <= 2)));
  return (
    <>
      <div className="sechd">
        <h1 style={{ margin: 0 }}>المنتجات <span className="mut" style={{ fontSize: 18 }}>({list.length})</span></h1>
        <Link className="btn acc" href="/admin/products/new">+ منتج جديد</Link>
      </div>
      <form style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <input className="in" name="q" defaultValue={q} placeholder="بحث بالاسم" style={{ maxWidth: 280 }} />
        <select name="c" defaultValue={c} style={{ width: "auto" }}>
          <option value="">كل الأقسام</option>
          {cats.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" name="low" value="1" defaultChecked={low} /> مخزون قليل</label>
        <button className="btn sm">تصفية</button>
      </form>
      <div className="card-b scroll">
        <table className="mcards pcards">
          <thead><tr><th></th><th>المنتج</th><th>القسم</th><th>السعر</th><th>المخزون</th><th>مميز</th><th>ظاهر</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => {
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              const lowV = p.variants.filter((v) => v.stock <= 2).length;
              return (
                <tr key={p.id} style={{ opacity: p.active ? 1 : 0.55 }}>
                  <td className="c-img">{p.images[0] && <Image className="tbl-img" src={p.images[0].url} alt="" width={48} height={60} />}</td>
                  <td className="c-name"><Link href={`/admin/products/${p.id}`} style={{ fontWeight: 700 }}>{p.name}</Link><div className="mut" style={{ fontSize: 13 }}>{p.variants.length} خيار</div></td>
                  <td className="c-cat">{p.category.name}</td>
                  <td className="c-price" style={{ whiteSpace: "nowrap" }}>{money(p.price)}</td>
                  <td className="c-stock"><span className="mlab">المخزون: </span><b style={{ color: stock === 0 ? "#b42318" : undefined }}>{stock}</b>{lowV > 0 && <div className="field-err">{lowV} خيار قليل</div>}</td>
                  <td className="c-feat">
                    <form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="featured" />
                      <button className={`chip${p.featured ? " on" : ""}`} aria-label="مميز">{p.featured ? "★" : "☆"}</button></form>
                  </td>
                  <td className="c-vis">
                    <form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="active" />
                      <button className={`chip${p.active ? " on" : ""}`}>{p.active ? "ظاهر" : "مخفي"}</button></form>
                  </td>
                  <td className="c-edit"><Link className="btn ghost sm" href={`/admin/products/${p.id}`}>تعديل</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
