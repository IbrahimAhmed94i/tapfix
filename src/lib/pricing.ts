import { getDomain } from "@/domains";

// دالة نقية: بتتستخدم في الواجهة للعرض، وفي السيرفر للحساب الحقيقي.
// السيرفر مبيثقش أبدًا في أي سعر جاي من العميل، بياخد بس ids ويحسب بنفسه.
export function quote(domainId: string, partIds: string[]) {
  const domain = getDomain(domainId);
  if (!domain) throw new Error("مجال غير معروف");
  const ids = [...new Set(partIds)];
  const parts = ids.map((id) => domain.parts.find((p) => p.id === id));
  if (parts.length === 0 || parts.some((p) => !p)) throw new Error("جزء غير معروف");
  const ok = parts as NonNullable<(typeof parts)[number]>[];
  return {
    parts: ok,
    total: ok.reduce((s, p) => s + p.price, 0),
    minutes: ok.reduce((s, p) => s + p.minutes, 0),
  };
}
