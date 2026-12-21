"use client";
import { useActionState, useTransition } from "react";

/* مثل useActionState بس ما يمسح الحقول إذا صار خطأ */
export function useFormAction<S>(fn: (s: Awaited<S>, fd: FormData) => S | Promise<S>, init: Awaited<S>) {
  const [state, dispatch, pending] = useActionState<S, FormData>(fn, init);
  const [, start] = useTransition();
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(() => dispatch(fd));
  };
  return [state, onSubmit, pending] as const;
}
