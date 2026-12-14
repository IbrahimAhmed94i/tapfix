import type { Domain } from "@/domains/types";
import { quote } from "@/lib/pricing";
import { fmtFull, money, mins } from "@/lib/format";
import { Icon } from "./Icons";
import type { BookingResult } from "./Booking";

export default function Ticket({ domain, partIds, result, onReset }: {
  domain: Domain; partIds: string[]; result: BookingResult; onReset: () => void;
}) {
  const q = quote(domain.id, partIds);
  return (
    <div className="rise text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-black"><Icon.check className="scale-150" /></div>
      <h2 className="mt-3 text-xl font-semibold">اتحجز ميعادك</h2>
      <p className="mt-1 text-sm text-mute">{fmtFull(new Date(result.startsAt))}</p>

      <div className="mt-5 rounded-2xl border border-line bg-white/[0.03] text-start">
        <div className="space-y-2 p-4 text-sm">
          <div className="flex justify-between"><span className="text-mute">الخدمة</span><span>{domain.label}</span></div>
          <div className="flex justify-between gap-4"><span className="text-mute">الأجزاء</span><span>{q.parts.map((p) => p.name).join("، ")}</span></div>
          <div className="flex justify-between"><span className="text-mute">المدة المتوقعة</span><span className="num">{mins(result.minutes)}</span></div>
        </div>
        <div className="border-t border-dashed border-line p-4">
          <div className="flex items-end justify-between">
            <span className="text-sm text-mute">الإجمالي التقديري</span>
            <span className="num text-2xl font-semibold">{money(result.total)} <span className="text-sm font-normal">ج</span></span>
          </div>
          <p className="num mt-3 text-xs text-mute" dir="ltr">Ref #{result.id.slice(0, 8).toUpperCase()}</p>
        </div>
      </div>

      {result.demo && (
        <p className="mt-3 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-xs text-amber-100">
          ده وضع تجريبي: الحجز مش متسجّل فعليًا لأن قاعدة البيانات لسه مش موصّلة.
        </p>
      )}
      <button onClick={onReset} className="mt-5 w-full rounded-2xl border border-line py-3 font-medium">حجز جديد</button>
    </div>
  );
}
