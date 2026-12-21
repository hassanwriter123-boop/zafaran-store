"use client";
import { useFormAction } from "@/lib/use-form-action";
import { login, type FormState } from "../actions";

export function LoginForm() {
  const [state, onSubmit, pending] = useFormAction<FormState>(login, null);
  return (
    <form onSubmit={onSubmit} className="form" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
      {state?.error && <p className="alert err" role="alert">{state.error}</p>}
      <label>اسم المستخدم<input className="in" name="username" autoComplete="username" required dir="ltr" /></label>
      <label>كلمة السر<input className="in" name="password" type="password" autoComplete="current-password" required dir="ltr" /></label>
      <button className="btn acc" disabled={pending}>{pending ? "جاري الدخول…" : "دخول"}</button>
    </form>
  );
}
