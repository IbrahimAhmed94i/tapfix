import { NextResponse } from "next/server";
import { z } from "zod";
import { admin, hasDb } from "@/lib/supabase";

const Body = z.object({
  starts: z.array(z.string().datetime()).min(1).max(48),
  minutes: z.number().int().min(10).max(600),
});

// بيرجّع المواعيد اللي فيها فني فاضي على الأقل. القرار النهائي دايمًا لقيد قاعدة البيانات وقت الحجز.
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  const { starts, minutes } = parsed.data;

  if (!hasDb()) return NextResponse.json({ available: starts, demo: true });

  const sb = admin();
  const centerId = process.env.DEMO_CENTER_ID!;
  const ms = starts.map((s) => new Date(s).getTime());
  const from = new Date(Math.min(...ms)).toISOString();
  const to = new Date(Math.max(...ms) + minutes * 60_000).toISOString();

  const [techs, bookings] = await Promise.all([
    sb.from("technicians").select("id").eq("center_id", centerId).eq("active", true),
    sb.from("bookings").select("technician_id,starts_at,ends_at").eq("center_id", centerId)
      .neq("status", "cancelled").lt("starts_at", to).gt("ends_at", from),
  ]);
  if (techs.error || bookings.error) return NextResponse.json({ error: "تعذّر تحميل المواعيد" }, { status: 500 });

  const total = techs.data.length;
  const available = starts.filter((s) => {
    const a = new Date(s).getTime(), b = a + minutes * 60_000;
    const busy = new Set(
      bookings.data.filter((x) => new Date(x.starts_at).getTime() < b && new Date(x.ends_at).getTime() > a)
        .map((x) => x.technician_id),
    );
    return busy.size < total;
  });
  return NextResponse.json({ available });
}
