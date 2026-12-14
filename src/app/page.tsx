"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { domains, getDomain } from "@/domains";
import { quote } from "@/lib/pricing";
import { money, mins } from "@/lib/format";
import { Icon, domainIcon } from "@/components/Icons";
import Diagnose from "@/components/Diagnose";
import Booking, { type BookingResult } from "@/components/Booking";
import Ticket from "@/components/Ticket";

// الـ 3D بيتحمّل بس لما يتطلب، وبدون SSR
const Scene = dynamic(() => import("@/components/Scene"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-sm text-mute">جاري تحميل المجسم…</div>,
});

function canRun3D() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    const nav = navigator as Navigator & { deviceMemory?: number };
    return !!gl && (nav.deviceMemory ?? 4) >= 2 && navigator.hardwareConcurrency >= 2;
  } catch { return false; }
}

type Step = "pick" | "book" | "done";

export default function Page() {
  const [domainId, setDomainId] = useState(domains[0].id);
  const [selected, setSelected] = useState<string[]>([]);
  const [xray, setXray] = useState(true);
  const [use3D, setUse3D] = useState<boolean | null>(null);
  const [step, setStep] = useState<Step>("pick");
  const [open, setOpen] = useState(false); // القايمة المفتوحة على الموبايل
  const [result, setResult] = useState<BookingResult | null>(null);

  // لازم بعد التحميل لأن الفحص بيحتاج المتصفح (تجنبًا لتعارض الـ hydration)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setUse3D(canRun3D()), []);

  const domain = getDomain(domainId)!;
  const q = useMemo(() => (selected.length ? quote(domainId, selected) : null), [domainId, selected]);
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const switchDomain = (id: string) => { setDomainId(id); setSelected([]); setStep("pick"); setResult(null); };
  const reset = () => { setSelected([]); setStep("pick"); setResult(null); setOpen(false); };
  const showList = open || use3D === false; // لو مفيش 3D القايمة هي الواجهة

  return (
    <main className="relative h-dvh overflow-hidden" style={{ ["--a" as string]: domain.accent }}>
      {/* المشهد */}
      <div className="absolute inset-0 lg:ps-[432px]">
        {use3D === null ? null : use3D ? (
          <Scene key={domainId} domain={domain} selected={selected} xray={xray} onToggle={toggle} />
        ) : (
          <p className="grid h-full place-items-center px-10 text-center text-mute">
            جهازك مش مناسب للعرض الثلاثي الأبعاد، اختار الجزء من القايمة وكمّل الحجز عادي.
          </p>
        )}
      </div>

      {/* الشريط العلوي */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] lg:ps-[444px]">
        <div className="pointer-events-auto glass flex items-center gap-1 rounded-full p-1" role="tablist" aria-label="المجال">
          {domains.map((d) => {
            const I = domainIcon(d.id), on = d.id === domainId;
            return (
              <button key={d.id} role="tab" aria-selected={on} onClick={() => switchDomain(d.id)}
                className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition"
                style={{ background: on ? d.accent : "transparent", color: on ? "#000" : "var(--ink)" }}>
                <I /> {d.label}
              </button>
            );
          })}
        </div>
        {use3D && (
          <button onClick={() => setXray((x) => !x)} aria-pressed={xray}
            className="pointer-events-auto glass flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium transition"
            style={{ color: xray ? "var(--a)" : "var(--ink)", borderColor: xray ? "var(--a)" : undefined }}>
            <Icon.scan /> وضع الأشعة
          </button>
        )}
      </header>

      {use3D && step === "pick" && selected.length === 0 && (
        <p className="pointer-events-none absolute inset-x-0 top-20 z-10 text-center text-sm text-mute lg:ps-[432px]">
          لف المجسم بصباعك، وادوس على الجزء البايظ
        </p>
      )}

      {/* اللوحة: شيت من تحت على الموبايل، وعمود جانبي على الشاشات الكبيرة */}
      <aside className="glass absolute inset-x-0 bottom-0 z-20 max-h-[82dvh] overflow-y-auto rounded-t-3xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:inset-y-4 lg:start-4 lg:end-auto lg:bottom-4 lg:max-h-none lg:w-[400px] lg:rounded-3xl lg:p-5">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 lg:hidden" aria-hidden />

        {step === "pick" && (
          <div className="flex min-h-full flex-col">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-semibold">إيه العطل؟</h1>
              {use3D !== false && (
                <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
                  className="flex items-center gap-1 text-sm text-mute lg:hidden">
                  {open ? "إخفاء القايمة" : "عرض القايمة"}
                  <Icon.chevron className={open ? "rotate-180 transition" : "transition"} />
                </button>
              )}
            </div>

            {!showList && selected.length === 0 && <p className="mt-2 text-sm text-mute lg:hidden">دوس على الجزء في المجسم، أو افتح القايمة.</p>}
            {!showList && q && <p className="mt-2 text-sm lg:hidden">{q.parts.map((p) => p.name).join("، ")}</p>}

            <ul className={`mt-3 gap-2 ${showList ? "grid" : "hidden lg:grid"}`}>
              {domain.parts.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <li key={p.id}>
                    <button onClick={() => toggle(p.id)} aria-pressed={on}
                      className="flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start transition active:scale-[.99]"
                      style={{ borderColor: on ? "var(--a)" : "var(--line)", background: on ? "color-mix(in srgb, var(--a) 14%, transparent)" : "rgba(255,255,255,.03)" }}>
                      <span className="grid size-5 shrink-0 place-items-center rounded-full border text-black"
                        style={{ borderColor: on ? "var(--a)" : "var(--line)", background: on ? "var(--a)" : "transparent" }}>
                        {on && <Icon.check />}
                      </span>
                      <span className="flex-1 font-medium">{p.name}</span>
                      <span className="num text-sm">{money(p.price)} ج</span>
                      <span className="num w-14 text-end text-xs text-mute">{mins(p.minutes)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className={showList ? "" : "hidden lg:block"}>
              <Diagnose domain={domain} onConfirm={(id) => setSelected((s) => (s.includes(id) ? s : [...s, id]))} />
            </div>

            <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 lg:mt-6">
              <div>
                <p className="text-xs text-mute">الإجمالي التقديري</p>
                <p className="num text-2xl font-semibold">{money(q?.total ?? 0)} <span className="text-sm font-normal">ج</span></p>
                {q && <p className="num text-xs text-mute">حوالي {mins(q.minutes)}</p>}
              </div>
              <button disabled={!q} onClick={() => setStep("book")}
                className="rounded-2xl bg-accent px-6 py-3 font-semibold text-black transition disabled:opacity-30">
                اختار الميعاد
              </button>
            </div>
          </div>
        )}

        {step === "book" && (
          <Booking key={selected.join(",")} domain={domain} partIds={selected} onBack={() => setStep("pick")}
            onDone={(r) => { setResult(r); setStep("done"); }} />
        )}

        {step === "done" && result && <Ticket domain={domain} partIds={selected} result={result} onReset={reset} />}
      </aside>
    </main>
  );
}
