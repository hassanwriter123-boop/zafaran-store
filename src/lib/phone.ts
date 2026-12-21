/** يحوّل رقم موبايل عراقي لصيغة 07XXXXXXXXX أو يرجع null إذا مو صحيح */
export function normalizeIraqiPhone(input: string): string | null {
  const ascii = input
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[\s\-().]/g, "");
  let n = ascii;
  if (n.startsWith("+964")) n = "0" + n.slice(4);
  else if (n.startsWith("00964")) n = "0" + n.slice(5);
  else if (n.startsWith("964")) n = "0" + n.slice(3);
  else if (n.startsWith("7") && n.length === 10) n = "0" + n;
  return /^07\d{9}$/.test(n) ? n : null;
}

export const phoneToWa = (p: string) => "964" + p.replace(/^0/, "");
