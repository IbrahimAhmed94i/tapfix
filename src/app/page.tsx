"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { domains, getDomain } from "@/domains";
import { quote } from "@/lib/pricing";

// الـ 3D بيتحمّل بس لما يتطلب (بره الـ bundle الأساسي) وبدون SSR
const Scene = dynamic(() => import("@/components/Scene"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-cyan-300/60">جاري التحميل…</div>,
});

function canRun3D() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    const nav = navigator as Navigator & { deviceMemory?: number };
    return !!gl && (nav.deviceMemory ?? 4) >= 2 && navigator.hardwareConcurrency >= 2;
  } catch {
    return false;
  }
}

const toB64 = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1]);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(f);
  });

type Suggestion = { partId: string | null; reason?: string; confidence?: number };

export default function Page() {
  const [domainId, setDomainId] = useState(domains[0].id);
  const [selected, setSelected] = useState<string[]>([]);
  const [xray, setXray] = useState(true);
  const [use3D, setUse3D] = useState<boolean | null>(null);
  const [text, setText] = useState("");
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", when: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => setUse3D(canRun3D()), []);

  const domain = getDomain(domainId)!;
  const q = useMemo(() => (selected.length ? quote(domainId, selected) : null), [domainId, selected]);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const switchDomain = (id: string) => { setDomainId(id); setSelected([]); setSuggestion(null); setMsg(""); };

  async function diagnose(file?: File) {
    setBusy(true); setSuggestion(null);
    try {
      if (file && file.size > 4_000_000) throw new Error("الصورة أكبر من 4MB");
      const body = { domainId, text, image: file ? await toB64(file) : undefined, mime: file?.type };
      const r = await fetch("/api/diagnose", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setSuggestion(await r.json());
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "حصل خطأ");
    } finally { setBusy(false); }
  }

  async function book() {
    if (!q) return setMsg("اختار جزء الأول");
    const d = new Date(form.when);
    if (isNaN(d.getTime())) return setMsg("اختار ميعاد");
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/book", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainId, partIds: selected, startsAt: d.toISOString(), name: form.name, phone: form.phone }),
      });
      const j = await r.json();
      setMsg(r.ok ? `تم الحجز. الإجمالي ${j.total} جنيه` : r.status === 409 ? "الميعاد ده اتحجز، اختار ميعاد تاني" : j.error ?? "حصل خطأ");
    } finally { setBusy(false); }
  }

  const input = "w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none focus:border-[var(--a)]";

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_400px]" style={{ ["--a" as string]: domain.accent }}>
      <section className="relative h-[55dvh] lg:h-dvh">
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
          <div className="flex gap-2">
            {domains.map((d) => (
              <button key={d.id} onClick={() => switchDomain(d.id)} aria-pressed={d.id === domainId}
                className="rounded-full border px-4 py-1.5 text-sm transition"
                style={{ borderColor: d.id === domainId ? d.accent : "#ffffff26", color: d.id === domainId ? d.accent : "#fff" }}>
                {d.label}
              </button>
            ))}
          </div>
          <button onClick={() => setXray((x) => !x)} aria-pressed={xray}
            className="rounded-full border border-white/20 px-4 py-1.5 text-sm">
            وضع الأشعة {xray ? "✓" : ""}
          </button>
        </div>
        {use3D === null ? null : use3D ? (
          <Scene key={domainId} domain={domain} selected={selected} xray={xray} onToggle={toggle} />
        ) : (
          <p className="grid h-full place-items-center px-8 text-center text-white/60">
            جهازك مش مناسب للعرض الثلاثي الأبعاد. اختار الجزء من القايمة وكمّل الحجز عادي.
          </p>
        )}
      </section>

      <aside className="space-y-5 overflow-y-auto border-white/10 p-5 lg:border-s">
        <div>
          <h1 className="text-xl font-bold">إيه العطل؟</h1>
          <p className="mt-1 text-sm text-white/60">دوس على الجزء في المجسم أو اختاره من هنا.</p>
        </div>

        <ul className="space-y-2">
          {domain.parts.map((p) => {
            const on = selected.includes(p.id);
            return (
              <li key={p.id}>
                <button onClick={() => toggle(p.id)} aria-pressed={on}
                  className="flex w-full items-center justify-between rounded-lg border px-4 py-3 text-start transition"
                  style={{ borderColor: on ? domain.accent : "#ffffff1f", background: on ? `${domain.accent}1f` : "transparent" }}>
                  <span>{p.name}</span>
                  <span className="text-sm text-white/60">{p.price} ج · {p.minutes} د</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="space-y-2 rounded-lg border border-white/10 p-4">
          <label className="text-sm text-white/70" htmlFor="desc">مش عارف الجزء؟ وصف العطل أو صوّره</label>
          <textarea id="desc" className={input} rows={2} value={text} onChange={(e) => setText(e.target.value.slice(0, 300))} />
          <div className="flex items-center gap-2">
            <button disabled={busy || !text.trim()} onClick={() => diagnose()} className="rounded-md bg-white/10 px-3 py-1.5 text-sm disabled:opacity-40">اقترح</button>
            <input type="file" accept="image/*" capture="environment" className="text-xs"
              onChange={(e) => e.target.files?.[0] && diagnose(e.target.files[0])} />
          </div>
          {suggestion && (
            suggestion.partId ? (
              <div className="rounded-md bg-white/5 p-3 text-sm">
                <p>الاقتراح: <b>{domain.parts.find((p) => p.id === suggestion.partId)?.name}</b></p>
                <p className="text-white/60">{suggestion.reason}</p>
                <p className="mt-1 text-xs text-white/50">الاقتراح تقديري. أكّده بنفسك قبل ما تكمّل.</p>
                <button onClick={() => { if (!selected.includes(suggestion.partId!)) toggle(suggestion.partId!); setSuggestion(null); }}
                  className="mt-2 rounded-md px-3 py-1.5 text-black" style={{ background: domain.accent }}>أكّد الجزء</button>
              </div>
            ) : <p className="text-sm text-white/60">مقدرتش أحدد الجزء. اختاره من القايمة.</p>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-lg">
            الإجمالي التقديري: <b>{q ? q.total : 0}</b> ج
            {q && <span className="text-sm text-white/60"> · حوالي {q.minutes} دقيقة</span>}
          </p>
          <input className={input} placeholder="الاسم" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="رقم الموبايل" inputMode="tel" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className={input} type="datetime-local" step={1800} value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })} />
          <button disabled={busy} onClick={book} className="w-full rounded-md py-2.5 font-semibold text-black disabled:opacity-50" style={{ background: domain.accent }}>
            احجز الميعاد
          </button>
          {msg && <p role="status" className="text-sm text-white/80">{msg}</p>}
          <p className="text-xs text-white/40">السعر تقديري وبيتأكد بعد الفحص.</p>
        </div>
      </aside>
    </main>
  );
}
