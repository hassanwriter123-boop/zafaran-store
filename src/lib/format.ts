export const fmtDate = (d: Date | string) =>
  new Intl.DateTimeFormat("ar-IQ-u-nu-latn", { timeZone: "Asia/Baghdad", dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
export const fmtDay = (d: Date | string) =>
  new Intl.DateTimeFormat("ar-IQ-u-nu-latn", { timeZone: "Asia/Baghdad", day: "numeric", month: "short" }).format(new Date(d));
