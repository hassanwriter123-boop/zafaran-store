import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { provinces, settings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { SITE } from "@/lib/site";
import { money } from "@/lib/money";
import { ContactForm, PasswordForm, ProvincesForm } from "../forms";

export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const [rows, wa] = await Promise.all([
    db.select().from(provinces).orderBy(asc(provinces.sort)),
    db.query.settings.findFirst({ where: eq(settings.key, "whatsapp") }),
  ]);
  return (
    <>
      <h1>التوصيل والإعدادات</h1>
      <h2 id="whatsapp" style={{ fontSize: 24 }}>رقم واتساب المتجر</h2>
      <p className="mut">هذا الرقم يظهر للزبائن بالمتجر، وتوصلك عليه رسائل الطلبات. ما مكتوب بالكود، ينحفظ بقاعدة البيانات بس.</p>
      <ContactForm phone={wa?.value ?? ""} />
      <h2 style={{ fontSize: 24, marginTop: 28 }}>أجور التوصيل حسب المحافظة</h2>
      <p className="mut">التوصيل مجاني تلقائياً للطلبات فوق {money(SITE.freeShippingOver)}.</p>
      <ProvincesForm rows={rows} />
      <h2 style={{ fontSize: 24, marginTop: 28 }}>تغيير كلمة السر</h2>
      <PasswordForm />
    </>
  );
}
