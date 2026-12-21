import type { Metadata } from "next";
import { TrackForm } from "@/components/track-form";

export const metadata: Metadata = { title: "تتبع طلبك", description: "تابع حالة طلبك من متجر الزعفران برقم الطلب ورقم الهاتف." };

export default function TrackPage() {
  return (
    <section className="band"><div className="wrap">
      <h1 style={{ fontSize: "clamp(30px,4vw,44px)" }}>تتبع طلبك</h1>
      <p className="mut">اكتب رقم الطلب (يوصلك بعد الطلب) ورقم الهاتف اللي طلبت بيه.</p>
      <TrackForm />
    </div></section>
  );
}
