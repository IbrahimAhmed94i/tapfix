"use client";
import { useEffect, useMemo, useState } from "react";
import type { Domain } from "@/domains/types";
import { quote } from "@/lib/pricing";
import { dayStarts } from "@/lib/slots";
import { fmtTime, fmtWeekday, money, mins } from "@/lib/format";
import { Icon } from "./Icons";

export type BookingResult = { id: string; total: number; minutes: number; startsAt: string; demo?: boolean };

export default function Booking({ domain, partIds, onBack, onDone }: {
  domain: Domain; partIds: string[]; onBack: () => void; onDone: (r: BookingResult) => void;
}) {
  const q = useMemo(() => quote(domain.id, partIds), [domain.id, partIds]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d;
  }), []);

  const [dayIdx, setDayIdx] = useState(() => Math.max(0, days.findIndex((d) => dayStarts(d, q.minutes).length > 0)));
  const starts = useMemo(() => dayStarts(days[dayIdx], q.minutes), [days, dayIdx, q.minutes]);
  const key = `${dayIdx}:${q.minutes}`;
  const [res, setRes] = useState<{ key: string; set: Set<string> } | null>(null);
  const avail = res?.key === key ? res.set : null; // نتيجة اليوم الحالي بس
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!starts.length) return;
    const ac = new AbortController();
    fetch("/api/slots", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal,
      body: JSON.stringify({ starts: starts.map((d) => d.toISOString()), minutes: q.minutes }),
    })
      .then((r) => r.json())
      .then((j) => { setErr(""); setRes({ key, set: new Set<string>(j.available ?? []) }); })
      .catch((e) => { if (e.name !== "AbortError") setErr("تعذّر تحميل المواعيد، جرّب تاني"); });
    return () => ac.abort();
  }, [starts, q.minutes, key]);

  async function submit() {
    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!slot) return setErr("اختار ميعاد الأول");
    if (name.trim().length < 2) return setErr("اكتب اسمك");
    if (!/^\+?[0-9]{8,15}$/.test(cleanPhone)) return setErr("رقم الموبايل غير صحيح");
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/book", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainId: domain.id, partIds, startsAt: slot, name: name.trim(), phone: cleanPhone }),
      });
      const j = await r.json();
      if (r.ok) return onDone({ id: j.id, total: j.total, minutes: j.minutes, startsAt: slot, demo: j.demo });
      if (r.status === 409) { setErr("الميعاد ده اتحجز لسه حالًا، اختار ميعاد تاني"); setSlot(null); setRes((r) => { if (!r) return r; const n = new Set(r.set); n.delete(slot); return { ...r, set: n }; }); }
      else setErr(j.error ?? "حصل خطأ، جرّب تاني");
    } catch { setErr("مشكلة في الاتصال، جرّب تاني"); }
    finally { setBusy(false); }
  }

  const field = "w-full rounded-xl border border-line bg-black/30 px-4 py-3 text-base placeholder:text-mute/60";

  return (
    <div className="rise">
      <div className="flex items-center gap-2">
        <button onClick={onBack} aria-label="رجوع" className="grid size-9 place-items-center rounded-full border border-line"><Icon.back /></button>
        <h2 className="text-lg font-semibold">اختار الميعاد</h2>
      </div>

      <p className="mt-3 text-sm text-mute">
        {q.parts.map((p) => p.name).join("، ")}
        <span className="num"> ({money(q.total)} ج، {mins(q.minutes)})</span>
      </p>

      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="اليوم">
        {days.map((d, i) => {
          const on = i === dayIdx;
          return (
            <button key={i} role="tab" aria-selected={on} onClick={() => { setDayIdx(i); setSlot(null); setErr(""); }}
              className="flex min-w-14 flex-col items-center rounded-2xl border px-3 py-2 transition"
              style={{ borderColor: on ? "var(--a)" : "var(--line)", background: on ? "color-mix(in srgb, var(--a) 16%, transparent)" : "transparent" }}>
              <span className="text-xs text-mute">{i === 0 ? "النهاردة" : fmtWeekday(d)}</span>
              <span className="num text-lg font-semibold">{d.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4" aria-live="polite">
        {!starts.length ? (
          <p className="rounded-xl border border-line p-4 text-sm text-mute">مفيش مواعيد متاحة في اليوم ده. جرّب يوم تاني.</p>
        ) : avail === null && !err ? (
          <div className="grid grid-cols-3 gap-2">{Array.from({ length: 9 }, (_, i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-white/5" />)}</div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {starts.map((d) => {
              const iso = d.toISOString();
              const free = avail?.has(iso) ?? false;
              const on = slot === iso;
              return (
                <button key={iso} disabled={!free} onClick={() => setSlot(iso)} aria-pressed={on}
                  className="num h-11 rounded-xl border text-sm transition disabled:line-through disabled:opacity-35"
                  style={{ borderColor: on ? "var(--a)" : "var(--line)", background: on ? "var(--a)" : "transparent", color: on ? "#000" : undefined, fontWeight: on ? 600 : 400 }}>
                  {fmtTime(d)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3">
        <input className={field} placeholder="الاسم" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={field} placeholder="رقم الموبايل" inputMode="tel" autoComplete="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>

      {err && <p role="alert" className="mt-3 text-sm text-red-300">{err}</p>}

      <button onClick={submit} disabled={busy}
        className="mt-4 w-full rounded-2xl bg-accent py-3.5 text-base font-semibold text-black disabled:opacity-50">
        {busy ? "بنأكد الحجز…" : "أكّد الحجز"}
      </button>
      <p className="mt-2 text-center text-xs text-mute">السعر تقديري وبيتأكد بعد الفحص.</p>
    </div>
  );
}
