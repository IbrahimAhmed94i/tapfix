import { NextResponse } from "next/server";
import { z } from "zod";
import { quote } from "@/lib/pricing";
import { admin, hasDb } from "@/lib/supabase";

const Body = z.object({
  domainId: z.string(),
  partIds: z.array(z.string()).min(1).max(8),
  startsAt: z.string().datetime(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().regex(/^\+?[0-9]{8,15}$/, "رقم الموبايل غير صحيح"),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "بيانات غير صحيحة" }, { status: 400 });
  const b = parsed.data;

  let q;
  try { q = quote(b.domainId, b.partIds); } // السعر والمدة من السيرفر، مش من العميل
  catch { return NextResponse.json({ error: "اختيار غير صحيح" }, { status: 400 }); }

  const start = new Date(b.startsAt);
  if (start.getTime() < Date.now() + 30 * 60_000) return NextResponse.json({ error: "اختار ميعاد بعد نص ساعة على الأقل" }, { status: 400 });
  const end = new Date(start.getTime() + q.minutes * 60_000);

  if (!hasDb())
    return NextResponse.json({ id: crypto.randomUUID(), total: q.total, minutes: q.minutes, demo: true });

  const sb = admin();
  const centerId = process.env.DEMO_CENTER_ID!;
  const { data: techs, error: tErr } = await sb.from("technicians").select("id").eq("center_id", centerId).eq("active", true);
  if (tErr || !techs?.length) return NextResponse.json({ error: "مفيش فنيين متاحين" }, { status: 500 });

  // نجرّب فني ورا فني. اللي بيمنع التعارض هو قيد EXCLUDE في Postgres (كود 23P01) مش الكود ده،
  // فحتى لو اتبعت طلبين في نفس اللحظة، واحد بس بينجح.
  for (const t of techs) {
    const { data, error } = await sb.from("bookings").insert({
      center_id: centerId, technician_id: t.id, domain_id: b.domainId, part_ids: b.partIds,
      total_price: q.total, starts_at: start.toISOString(), ends_at: end.toISOString(),
      customer_name: b.name, customer_phone: b.phone,
    }).select("id").single();
    if (!error) return NextResponse.json({ id: data.id, total: q.total, minutes: q.minutes });
    if (error.code !== "23P01") return NextResponse.json({ error: "تعذّر الحجز" }, { status: 500 });
  }
  return NextResponse.json({ error: "الميعاد محجوز" }, { status: 409 });
}
