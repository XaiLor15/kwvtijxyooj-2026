// Purple "20 / 11/2026" date block used next to announcements and events.
import { parseDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function DateTile({ date, className }: { date: string; className?: string }) {
  const d = parseDay(date);
  return (
    <div
      className={cn(
        "flex w-[4.5rem] shrink-0 flex-col items-center justify-center overflow-hidden rounded-sm bg-primary text-center text-primary-foreground",
        className,
      )}
    >
      <span className="pt-2 text-2xl font-bold leading-none tabular-nums">
        {d ? d.getDate() : "?"}
      </span>
      <span className="mt-1.5 w-full bg-black/15 py-1 text-xs tabular-nums">
        {d ? `${d.getMonth() + 1}/${d.getFullYear()}` : "—"}
      </span>
    </div>
  );
}
