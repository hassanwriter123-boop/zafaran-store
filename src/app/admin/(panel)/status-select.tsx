"use client";
import { useTransition } from "react";
import { updateOrderStatus } from "../actions";
import { STATUS_LABEL } from "@/lib/site";

const NEXT: Record<string, string[]> = {
  pending: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
  confirmed: ["confirmed", "shipped", "delivered", "cancelled"],
  shipped: ["shipped", "delivered", "returned", "cancelled"],
  delivered: ["delivered", "returned"],
  cancelled: ["cancelled"],
  returned: ["returned"],
};

export function StatusSelect({ id, status }: { id: number; status: string }) {
  const [pending, start] = useTransition();
  const opts = NEXT[status] ?? [status];
  return (
    <select aria-label="تغيير الحالة" value={status} disabled={pending || opts.length === 1} style={{ width: "auto", minWidth: 130 }}
      onChange={(e) => {
        const v = e.target.value;
        if ((v === "cancelled" || v === "returned") && !confirm(`متأكد؟ راح ترجع الكميات للمخزون وما تكدر تغير الحالة بعدين.`)) { e.target.value = status; return; }
        const fd = new FormData();
        fd.set("id", String(id));
        fd.set("status", v);
        start(() => updateOrderStatus(fd));
      }}>
      {opts.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
    </select>
  );
}
