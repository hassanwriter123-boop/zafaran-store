import Link from "next/link";

export default function NotFound() {
  return (
    <div className="band" style={{ textAlign: "center", minHeight: "60vh", display: "grid", placeItems: "center" }}>
      <div>
        <h1>الصفحة غير موجودة</h1>
        <p className="mut">يمكن الرابط غلط أو المنتج انشال.</p>
        <Link className="btn acc" href="/">ارجع للرئيسية</Link>
      </div>
    </div>
  );
}
