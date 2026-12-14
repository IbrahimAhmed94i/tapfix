"use client";
import { useState } from "react";
import type { Domain } from "@/domains/types";
import { Icon } from "./Icons";

type Suggestion = { partId: string | null; reason?: string };

const toB64 = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1]);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(f);
  });

export default function Diagnose({ domain, onConfirm }: { domain: Domain; onConfirm: (partId: string) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sug, setSug] = useState<Suggestion | null>(null);
  const [err, setErr] = useState("");

  async function run(file?: File) {
    setBusy(true); setSug(null); setErr("");
    try {
      if (file && file.size > 4_000_000) throw new Error("الصورة أكبر من 4 ميجا");
      const r = await fetch("/api/diagnose", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainId: domain.id, text: text || undefined, image: file ? await toB64(file) : undefined, mime: file?.type }),
      });
      setSug(await r.json());
    } catch (e) {
      setErr(e instanceof Error ? e.message : "حصل خطأ، جرّب تاني");
    } finally { setBusy(false); }
  }

  const part = sug?.partId ? domain.parts.find((p) => p.id === sug.partId) : null;

  return (
    <section className="mt-4 rounded-2xl border border-line bg-white/[0.03] p-3">
      <label htmlFor="desc" className="text-sm font-medium">مش عارف الجزء؟</label>
      <p className="text-xs text-mute">وصف العطل بكلامك أو صوّره، وهنقترح عليك الجزء.</p>
      <textarea id="desc" rows={2} value={text} onChange={(e) => setText(e.target.value.slice(0, 300))}
        placeholder="مثال: الشاشة مكسورة ومش بتستجيب"
        className="mt-2 w-full resize-none rounded-xl border border-line bg-black/30 px-3 py-2 text-sm placeholder:text-mute/60" />
      <div className="mt-2 flex items-center gap-2">
        <button disabled={busy || !text.trim()} onClick={() => run()}
          className="rounded-xl bg-white/10 px-4 py-2 text-sm disabled:opacity-40">
          {busy ? "بنفكر…" : "اقترح الجزء"}
        </button>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-sm">
          <Icon.camera /> صوّر العطل
          <input type="file" accept="image/*" capture="environment" className="sr-only"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) run(f); e.target.value = ""; }} />
        </label>
      </div>

      <div aria-live="polite">
        {err && <p className="mt-2 text-sm text-red-300">{err}</p>}
        {sug && (part ? (
          <div className="rise mt-3 rounded-xl border border-accent/50 bg-accent/10 p-3 text-sm">
            <p>الاقتراح: <b>{part.name}</b></p>
            {sug.reason && <p className="mt-0.5 text-mute">{sug.reason}</p>}
            <p className="mt-1 text-xs text-mute">الاقتراح تقديري، أكّده قبل ما تكمّل.</p>
            <button onClick={() => { onConfirm(part.id); setSug(null); }}
              className="mt-2 rounded-lg bg-accent px-4 py-1.5 font-semibold text-black">أكّد الجزء</button>
          </div>
        ) : (
          <p className="mt-2 text-sm text-mute">{sug.reason ?? "مقدرناش نحدد الجزء. اختاره من القايمة."}</p>
        ))}
      </div>
    </section>
  );
}
