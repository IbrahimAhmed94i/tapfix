export const OPEN = 10; // بداية الشغل
export const CLOSE = 21; // نهاية الشغل

// مواعيد البداية الممكنة في يوم معين (كل 30 دقيقة) بحيث الشغل يخلص قبل القفل
export function dayStarts(day: Date, minutes: number, now = new Date()) {
  const out: Date[] = [];
  for (let m = OPEN * 60; m + minutes <= CLOSE * 60; m += 30) {
    const d = new Date(day);
    d.setHours(0, m, 0, 0);
    if (d.getTime() >= now.getTime() + 30 * 60_000) out.push(d);
  }
  return out;
}
