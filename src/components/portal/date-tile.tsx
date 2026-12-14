// Gold date tag: big day over "2026.12", used next to announcements and events.
import { parseDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function DateTile({ date, className }: { date: string; className?: string }) {
  const d = parseDay(date);
  return (
    <div
      className={cn(
        "flex w-[4.5rem] shrink-0 flex-col items-center justify-center bg-gold-deep py-2 text-center text-white",
        className,
      )}
    >
      <span className="text-2xl font-semibold leading-none tabular-nums">
        {d ? String(d.getDate()).padStart(2, "0") : "?"}
      </span>
      <span className="mt-1 text-[11px] tabular-nums">
        {d ? `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}` : "—"}
      </span>
    </div>
  );
}
