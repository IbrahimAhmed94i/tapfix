const L = "ar-EG-u-nu-latn"; // عربي بأرقام لاتينية
export const money = (n: number) => new Intl.NumberFormat(L).format(n);
export const mins = (m: number) =>
  m >= 60 ? `${Math.floor(m / 60)} س${m % 60 ? ` و${m % 60} د` : ""}` : `${m} د`;
export const fmtTime = (d: Date) =>
  new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit", hour12: true }).format(d);
export const fmtWeekday = (d: Date) => new Intl.DateTimeFormat(L, { weekday: "short" }).format(d);
export const fmtFull = (d: Date) =>
  new Intl.DateTimeFormat(L, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(d);
