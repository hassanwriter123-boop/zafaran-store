export const COLORS: Record<string, string> = {
 "أسود": "#1f1f22",
 "أبيض": "#f3f2ee",
 "بيج": "#d8c1a1",
 "زيتي": "#5d6b3c",
 "كحلي": "#26365e",
 "أحمر": "#c4352b",
 "وردي": "#e9a6b8",
 "رمادي": "#9a9ea4",
 "بني": "#7a4b2a",
 "أزرق": "#3e70b8",
 "ذهبي": "#c9a14a",
 "فضي": "#c7cacf",
 "أصفر": "#f2c230",
 "عنابي": "#7b1a2a",
 "برتقالي": "#f26b1d",
 "أخضر غامق": "#1f4d4a",
 "أزرق فاتح": "#a9c4dc",
 "بنفسجي": "#7d6b9e",
 "متعدد": "conic-gradient(#c4352b,#f2c230,#3e70b8,#1f8a4c,#c4352b)"
};

export const colorCss = (name: string) => COLORS[name] ?? "#cccccc";
