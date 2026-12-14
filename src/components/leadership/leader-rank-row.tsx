// Part of the /leadership page (split out of src/routes/leadership.tsx).
import { Leader, statusMeta, termLabel } from "./shared";
import { PersonAvatar } from "@/components/person-avatar";
import { Building2, CalendarRange, ChevronRight, GitBranch, Pencil, Phone, X } from "lucide-react";

// Compact ranked row for everyone below the hero; the number shows the order
// of seniority inside the leadership.
export function LeaderRankRow({
  leader,
  rank,
  onClick,
  onViewMember,
  onEdit,
  onDelete,
}: {
  leader: Leader;
  rank: number;
  onClick: () => void;
  onViewMember: (id?: number) => void;
  onEdit?: (l: Leader) => void;
  onDelete?: (l: Leader) => void;
}) {
  const sm = statusMeta(leader.status);
  const term = termLabel(leader);
  const lineage = [leader.memberGen ? `Phaj ${leader.memberGen}` : "", leader.lineage]
    .filter(Boolean)
    .join(" · ");
  const phone = leader.phone && leader.phone !== "-" && leader.phone !== "020-xxxx-xxxx";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group flex cursor-pointer items-center gap-3 border-b border-border py-4 transition-colors hover:bg-brand-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-4 ${leader.status === "former" ? "opacity-80" : ""}`}
    >
      {/* NJU leader list: purple position with a left bar, names to the right */}
      <div className="hidden w-40 shrink-0 border-l-[3px] border-primary pl-3 sm:block">
        <div className="text-[11px] tabular-nums text-muted-foreground">{rank}</div>
        <div className="line-clamp-2 text-sm font-bold text-primary">{leader.position}</div>
      </div>
      <PersonAvatar
        name={leader.name}
        photo={leader.image || leader.photo}
        initials={leader.initials}
        className="h-11 w-11 rounded-xl text-sm"
        muted={leader.status === "former"}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-bold text-foreground">{leader.name}</span>
          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${sm.cls}`}>
            {sm.label}
          </span>
        </div>
        <div className="mt-0.5 truncate text-xs font-semibold text-primary sm:hidden">
          {leader.position}
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {leader.department && (
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3 w-3" /> {leader.department}
            </span>
          )}
          {term && (
            <span className="inline-flex items-center gap-1">
              <CalendarRange className="h-3 w-3" /> {term}
            </span>
          )}
          {lineage && (
            <span className="inline-flex items-center gap-1">
              <GitBranch className="h-3 w-3" /> {lineage}
            </span>
          )}
          {phone && (
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3 w-3" /> {leader.phone}
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {onEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(leader);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="ແກ້ໄຂ"
            aria-label={`ແກ້ໄຂ ${leader.name}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(leader);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
            title="ລຶບ"
            aria-label={`ລຶບ ${leader.name}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {leader.memberId ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewMember(leader.memberId);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="ເບິ່ງໃນສາຍຕະກູນ"
            aria-label={`ເບິ່ງ ${leader.name} ໃນສາຍຕະກູນ`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
