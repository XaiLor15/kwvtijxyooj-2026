import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "ພາບລວມ — ລະບົບຄຸ້ມຄອງຕະກູນ" },
      { name: "description", content: "ພາບລວມ — ລະບົບຄຸ້ມຄອງຂໍ້ມູນຕະກູນ" },
      { property: "og:title", content: "ພາບລວມ — ລະບົບຄຸ້ມຄອງຕະກູນ" },
      { property: "og:description", content: "ພາບລວມ — ລະບົບຄຸ້ມຄອງຂໍ້ມູນຕະກູນ" },
    ],
  }),
  component: DashboardPage,
});

import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { PersonAvatar } from "@/components/person-avatar";
import { Emblem } from "@/components/site-nav";
import { Crown, Award } from "lucide-react";
import { useMembers } from "@/lib/members-data";
import { getEventStatus } from "@/lib/events-data";
import { useEvents } from "@/lib/events-store";
import { useFinanceReadState, useTransactions } from "@/lib/treasury-store";
import { FinanceUnavailable } from "@/components/finance/finance-locked";
import { useLeaders } from "@/lib/leadership-store";
import { useElders } from "@/lib/elders-store";
import { useNews } from "@/lib/news-store";
import { usePermissions, type Module } from "@/lib/permissions";
import { textOf } from "@/lib/utils";
import { positionRank } from "@/components/leadership/shared";
import { canReadPrivate } from "@/lib/auth-state";
import { dmy, formatLaoDate, LAO_MONTHS, LAO_WEEKDAYS, relativeDay } from "@/lib/dates";
import { DateTile } from "@/components/portal/date-tile";
import { MoreLink, PortalHeading } from "@/components/portal/portal-section";
import { activityParticipantStats } from "@/lib/fund-finance";
import { useFundMembers } from "@/lib/fund-members-store";
import { MAX_PLAUSIBLE_AGE } from "@/lib/lineage";
import { formatKip } from "@/lib/money";
import { useAllParticipants } from "@/lib/participants-store";
import { AlertTriangle, CalendarClock, Megaphone, Newspaper, Wallet } from "lucide-react";

// Derive avatar initials from a member's Lao name (skip the ທ້າວ/ນາງ prefix).
const deriveInitials = (name: string) => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  const pick = parts.length >= 3 ? parts.slice(1) : parts;
  return pick
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
};

const roleColorFor = (role = "") =>
  role.includes("ຫົວໜ້າ") || role.includes("ຮອງ") || role.includes("ປະທານ") || role.includes("ເລຂາ")
    ? "text-amber-600 bg-amber-500/10"
    : role.includes("ປຶກສາ") || role.includes("ບັນພະ") || role.includes("ອາວຸໂສ")
      ? "text-violet-600 bg-violet-500/10"
      : "text-emerald-600 bg-emerald-500/10";

const icons: Record<string, React.ReactNode> = {
  dashboard: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  members: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  leadership: <Crown className="h-full w-full" strokeWidth={1.8} />,
  elders: <Award className="h-full w-full" strokeWidth={1.8} />,
  activities: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  finance: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  news: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      <path d="M18 14h-8" />
      <path d="M15 18h-5" />
      <path d="M10 6h8v4h-8V6Z" />
    </svg>
  ),
  trend_up: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  plus: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  tree: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="2" width="6" height="5" rx="1" />
      <rect x="2" y="17" width="6" height="5" rx="1" />
      <rect x="9" y="17" width="6" height="5" rx="1" />
      <rect x="16" y="17" width="6" height="5" rx="1" />
      <path d="M12 7v4" />
      <path d="M5 17v-3h14v3" />
      <path d="M12 14v3" />
    </svg>
  ),
  upload: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  chevron: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  pin: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="17" x2="12" y2="22" />
      <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
    </svg>
  ),
  calendar: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  location: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  users: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  check_circle: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
};

const quickActions = [
  {
    label: "ເພີ່ມສະມາຊິກ",
    module: "members",
    icon: "members",
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-500/10",
    to: "/members",
    search: { action: "add" },
  },
  {
    label: "ສ້າງກິດຈະກຳ",
    module: "activities",
    icon: "activities",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-500/10",
    to: "/activities",
    search: { action: "add" },
  },
  {
    label: "ເພີ່ມຂ່າວ",
    module: "news",
    icon: "news",
    colorClass: "text-pink-600",
    bgClass: "bg-pink-500/10",
    to: "/news",
    search: { action: "add" },
  },
  {
    label: "ຈັດການຄະນະນຳ",
    module: "leadership",
    icon: "leadership",
    colorClass: "text-orange-600",
    bgClass: "bg-orange-500/10",
    to: "/leadership",
  },
  {
    label: "ຈັດການຄັງເງິນ",
    module: "finance",
    icon: "finance",
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-500/10",
    to: "/finance",
  },
];

// News preview is now read live from the news store inside the component.

// Simple bar chart component
function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2 px-1" style={{ height: "96px" }}>
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <span className="text-[10px] font-semibold tabular-nums text-foreground">{d.value}</span>
          <div
            className="w-full rounded-t-sm transition-all duration-300"
            style={{
              height: `${Math.max(2, (d.value / max) * 64)}px`,
              backgroundColor: i === data.length - 1 ? "var(--brand-700)" : "var(--gold)",
            }}
          />
          <span className="text-[10px] text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// Donut chart
function DonutChart({
  segments,
}: {
  segments: { label?: string; value: number; color: string }[];
}) {
  const total = segments.reduce((a, b) => a + b.value, 0);
  let offset = 0;
  const r = 36,
    cx = 44,
    cy = 44,
    circ = 2 * Math.PI * r;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" className="shrink-0">
      {segments.map((seg, i) => {
        const pct = total > 0 ? seg.value / total : 0; // no data yet: draw nothing instead of NaN
        const dash = pct * circ;
        const gap = circ - dash;
        const el = (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth="12"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset * circ + circ / 4}
            style={{ transition: "stroke-dasharray 0.5s ease" }}
          />
        );
        offset += pct;
        return el;
      })}
      <circle cx={cx} cy={cy} r="24" fill="white" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="11" fill="#374151" fontWeight="600">
        {total}
      </text>
    </svg>
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const MEMBERS = useMembers();
  const eventsAll = useEvents();
  const txns = useTransactions();
  const leadersStore = useLeaders();
  const eldersStore = useElders();
  const newsStore = useNews();
  const perms = usePermissions();
  const visibleQuickActions = quickActions.filter((a) => perms.canCreate(a.module as Module));
  const [today, setToday] = useState<{ weekday: string; full: string }>({ weekday: "", full: "" });
  useEffect(() => {
    const d = new Date();
    setToday({
      weekday: `ວັນ${LAO_WEEKDAYS[d.getDay()]}`,
      full: `${d.getDate()} ${LAO_MONTHS[d.getMonth()]} ${d.getFullYear()}`,
    });
  }, []);

  // ----- Member stats -----
  const totalMembers = MEMBERS.length;
  const aliveCount = MEMBERS.filter((m) => m.status === "alive").length;
  const deceasedCount = totalMembers - aliveCount;
  const generations = new Set(MEMBERS.map((m) => m.gen));
  const totalGens = generations.size;
  const branches = new Set(MEMBERS.map((m) => m.branch));
  const totalBranches = branches.size;

  // ----- Live leadership & elders: prefer page-store; fall back to member-derived counts
  // so the numbers show immediately on first load (before user visits those pages).
  const leadersAll = leadersStore.filter((l) => l.active !== false);
  const eldersAll = eldersStore.filter((e) => e.active !== false);
  const leadersCount = leadersAll.length;
  const eldersCount = eldersAll.length;

  // ----- Event stats (computed from date/time) -----
  const eventsUpcoming = eventsAll.filter((e) => getEventStatus(e) === "upcoming").length;
  const eventsPast = eventsAll.filter((e) => getEventStatus(e) === "past").length;

  // ----- Finance stats from transactions store -----
  const income = txns
    .filter((t) => t.direction !== "expense")
    .reduce((a: number, t) => a + Math.abs(t.amount || 0), 0);
  const expense = txns
    .filter((t) => t.direction === "expense")
    .reduce((a: number, t) => a + Math.abs(t.amount || 0), 0);
  const balance = income - expense;

  const latestGen = generations.size
    ? Math.max(
        ...Array.from(generations as Set<number>)
          .map(Number)
          .filter((n) => !Number.isNaN(n)),
      )
    : 0;
  const latestNewsCount = newsStore.length;

  const stats = [
    {
      label: "ສະມາຊິກທັງໝົດ",
      value: String(totalMembers),
      growth: `${aliveCount} ເຄື່ອນໄຫວ · ${deceasedCount} ລ່ວງລັບ`,
      icon: "members",
      colorClass: "text-primary",
      bgClass: "bg-primary/8",
      to: "/members",
    },
    {
      label: "ຄະນະນຳ",
      value: String(leadersCount),
      growth: "ຄະນະນຳປັດຈຸບັນ",
      icon: "leadership",
      colorClass: "text-primary",
      bgClass: "bg-primary/8",
      to: "/leadership",
    },
    {
      label: "ຜູ້ອາວຸໂສ",
      value: String(eldersCount),
      growth: "ລາຍຊື່ຜູ້ອາວຸໂສ",
      icon: "elders",
      colorClass: "text-primary",
      bgClass: "bg-primary/8",
      to: "/elders",
    },
    {
      label: "ຈຳນວນ Phaj",
      value: String(totalGens),
      growth: latestGen ? `Phaj ລ່າສຸດ: Phaj ${latestGen}` : `${totalBranches} ກຸ່ມ`,
      icon: "tree",
      colorClass: "text-primary",
      bgClass: "bg-primary/8",
      to: "/members",
    },
    {
      label: "ກິດຈະກຳ",
      value: String(eventsAll.length),
      growth: `${eventsUpcoming} ກຳລັງຈະຈັດ · ${eventsPast} ຜ່ານມາແລ້ວ`,
      icon: "activities",
      colorClass: "text-primary",
      bgClass: "bg-primary/8",
      to: "/activities",
    },
    {
      label: "ຂ່າວສານ",
      value: String(latestNewsCount),
      growth: latestNewsCount ? "ຂ່າວທັງໝົດ" : "ຍັງບໍ່ມີຂ່າວ",
      icon: "news",
      colorClass: "text-primary",
      bgClass: "bg-primary/8",
      to: "/news",
    },
  ];

  // ----- Recent members (highest id = newest) -----
  const recentMembers = [...MEMBERS]
    .sort((a, b) => b.id - a.id)
    .slice(0, 6)
    .map((m) => ({
      id: m.id,
      name: m.name,
      gen: `Phaj ${m.gen}`,
      role: m.role,
      initials: deriveInitials(m.name),
      roleColor: roleColorFor(m.role),
    }));

  // ----- Top leaders preview (store first, fallback to derived list from members)
  // Serving leaders first, by position (ປະທານ before ເລຂານຸການ…).
  const statusOrder = (l: (typeof leadersAll)[number]) =>
    ({ active: 0, advisor: 1, former: 2 })[textOf(l.status) || "active"] ?? 0;
  const membersById = new Map(MEMBERS.map((m) => [m.id, m]));
  const leadersDisplay = [...leadersAll]
    .sort(
      (a, b) =>
        statusOrder(a) - statusOrder(b) ||
        positionRank(a.position) - positionRank(b.position) ||
        a.id - b.id,
    )
    .slice(0, 5)
    .map((l) => {
      const m = l.memberId ? membersById.get(l.memberId) : undefined;
      return {
        id: l.memberId ?? l.id,
        linked: !!l.memberId,
        name: l.name,
        position: l.position || "—",
        gen: textOf(l.generation) || (m ? `Phaj ${m.gen}` : ""),
        branch: textOf(l.lineage) || l.branch || "",
        initials: textOf(l.initials) || deriveInitials(l.name || ""),
        photo: l.photo,
        bio: l.bio,
      };
    });

  // ----- News preview (from news store) -----
  const newsPreview = [...newsStore]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 6)
    .map((n) => ({
      id: n.id,
      title: n.title,
      cat: n.category,
      date: n.date,
      author: n.author,
      pinned: !!n.pinned,
      summary: n.summary,
      image: n.image,
      urgent: !!n.urgent,
    }));

  // ----- Events preview (upcoming first, then past) -----
  const participants = useAllParticipants();
  const eventsPreview = [...eventsAll]
    .map((e) => ({ ...e, _status: getEventStatus(e) }))
    .sort((a, b) =>
      a._status !== b._status
        ? a._status === "upcoming"
          ? -1
          : 1
        : a._status === "upcoming"
          ? String(a.date).localeCompare(String(b.date))
          : String(b.date).localeCompare(String(a.date)),
    )
    .slice(0, 5)
    .map((e) => ({
      id: e.id,
      title: e.title,
      date: e.date,
      time: e.time,
      location: e.location,
      count: new Set(participants?.[e.id] ?? []).size,
      status: e._status,
    }));
  const nextEvent = eventsPreview.find((e) => e.status === "upcoming");

  // ----- Things worth knowing today -----
  // Finance is public to read; only shown once it has loaded.
  const finState = useFinanceReadState();
  const canSeeMoney = finState === "ok";
  // Data-quality notes are for signed-in members only.
  const isMember = canReadPrivate(perms.role);
  const fundMembers = useFundMembers();
  const overdue = (() => {
    if (!canSeeMoney) return null;
    const active = fundMembers.filter((f) => f.status === "active");
    let rows = 0;
    let amount = 0;
    const people = new Set<number>();
    for (const ev of eventsAll) {
      const st = activityParticipantStats({
        event: ev,
        activeFundMembers: active,
        membersById,
        transactions: txns,
        ignoreJoinDate: true,
      });
      for (const r of st.rows)
        if (r.status === "overdue") {
          rows += 1;
          amount += Math.max(0, r.expected - (r.donation?.amount || 0));
          people.add(r.member.id);
        }
    }
    return { rows, amount, people: people.size };
  })();
  const urgentNews = [...newsStore]
    .filter((n) => n.urgent || n.pinned)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  const dataChecks = isMember
    ? [
        MEMBERS.length > 20 && !MEMBERS.some((m) => m.gender === "F")
          ? `ບໍ່ມີສະມາຊິກຍິງເລີຍ (${MEMBERS.length} ຄົນເປັນຊາຍໝົດ) — ອາດປ້ອນເພດບໍ່ຄົບ`
          : "",
        MEMBERS.filter((m) => m.age > MAX_PLAUSIBLE_AGE).length
          ? `${MEMBERS.filter((m) => m.age > MAX_PLAUSIBLE_AGE).length} ຄົນ ອາຍຸເກີນ ${MAX_PLAUSIBLE_AGE} ປີ — ກວດວັນເກີດ`
          : "",
      ].filter(Boolean)
    : [];

  // ----- Recent transactions for finance card -----
  const recentTxns = [...txns]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.createdAt - a.createdAt)
    .slice(0, 4)
    .map((t) => {
      const who = (t.memberId != null && membersById.get(t.memberId)?.name) || t.contributor;
      const what = t.eventTitle || t.category || t.type || t.description || t.note;
      return {
        desc: [who, what].filter(Boolean).join(" · ") || "ທຸລະກຳ",
        amount: formatKip(
          t.direction === "expense" ? -Math.abs(t.amount || 0) : Math.abs(t.amount || 0),
          { signed: true },
        ),
        type: t.direction === "expense" ? "out" : "in",
        date: t.date,
      };
    });

  // ----- Members per generation (bar chart) -----
  const genCounts: Record<number, number> = {};
  for (const m of MEMBERS) genCounts[m.gen] = (genCounts[m.gen] || 0) + 1;
  const monthData = Object.keys(genCounts)
    .map((g) => Number(g))
    .sort((a, b) => a - b)
    .map((g) => ({ label: `Phaj ${g}`, value: genCounts[g] }));

  // ----- Gender split -----
  const maleCount = MEMBERS.filter((m) => m.gender === "M").length;
  const femaleCount = MEMBERS.filter((m) => m.gender === "F").length;
  const otherCount = totalMembers - maleCount - femaleCount;
  const genderData = [
    { label: "ຊາຍ", value: maleCount, color: "var(--brand-700)" },
    { label: "ຍິງ", value: femaleCount, color: "var(--gold)" },
    ...(otherCount > 0 ? [{ label: "ອື່ນໆ", value: otherCount, color: "#f59e0b" }] : []),
  ];

  // ----- Elders preview (store first, fallback to derived list from members)
  const eldersSource = eldersAll;
  const eldersPreview = [...eldersSource].slice(0, 5).map((e) => ({
    id: e.id,
    photo: e.photo,
    name: e.name || "—",
    role: e.position || textOf(e.role) || "ຜູ້ອາວຸໂສ",
    gen: textOf(e.generation),
    initials: textOf(e.initials) || deriveInitials(e.name || ""),
  }));

  // ----- Monthly activities (last 6 months) -----
  const now = new Date();
  const monthsArr: { key: string; label: string; value: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthsArr.push({
      key,
      label: `${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`,
      value: 0,
    });
  }
  for (const e of eventsAll) {
    const k = String(e.date || "").slice(0, 7);
    const m = monthsArr.find((x) => x.key === k);
    if (m) m.value += 1;
  }

  // ----- Portal blocks -----
  const [featured, ...moreNews] = newsPreview;
  const announcements = [...newsStore]
    .filter((n) => n.pinned || n.urgent || n.category === "ປະກາດ")
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 4);
  const imageUrl = (u?: string | null) => (u && /^https?:\/\//.test(u) ? u : null);
  const NewsImage = ({
    src,
    label,
    big = false,
  }: {
    src?: string | null;
    label: string;
    big?: boolean;
  }) =>
    imageUrl(src) ? (
      <img src={imageUrl(src)!} alt="" loading="lazy" className="h-full w-full object-cover" />
    ) : (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground/60">
        <Newspaper className={big ? "h-12 w-12" : "h-9 w-9"} strokeWidth={1.5} />
        {big && <span className="text-sm">{label}</span>}
      </div>
    );

  // ----- Banner slides: news that has a picture -----
  const heroSlides = newsPreview.filter((n) => imageUrl(n.image)).slice(0, 5);
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (heroSlides.length < 2) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % heroSlides.length), 6000);
    return () => clearInterval(t);
  }, [heroSlides.length]);
  const currentSlide = heroSlides[slide % Math.max(1, heroSlides.length)];
  const [mainLeader, ...otherLeaders] = leadersDisplay;
  const [mainElder, ...otherElders] = eldersPreview;
  const bandImage = imageUrl(featured?.image);
  const wrap = "mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-11";
  const empty = (text: string, light = false) => (
    <p
      className={cn("py-10 text-center text-sm", light ? "text-white/70" : "text-muted-foreground")}
    >
      {text}
    </p>
  );

  return (
    <div className="bg-background">
      {/* ── Full-screen banner ── */}
      <section className="relative h-[100svh] min-h-[560px] overflow-hidden bg-brand-950 text-white">
        {heroSlides.length > 0 ? (
          heroSlides.map((n, i) => (
            <img
              key={n.id}
              src={imageUrl(n.image)!}
              alt=""
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
                i === slide ? "opacity-100" : "opacity-0",
              )}
            />
          ))
        ) : (
          <div className="portal-stripes absolute inset-0">
            <Emblem className="absolute right-[6%] top-1/2 h-[62%] w-auto -translate-y-1/2 text-white/10" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div
          className={cn(
            wrap,
            "absolute inset-x-0 bottom-0 flex flex-col gap-8 pb-12 sm:flex-row sm:items-end sm:justify-between",
          )}
        >
          <div className="max-w-3xl">
            <p className="text-sm text-gold-light">
              {today.weekday} · {today.full}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold tracking-wide md:text-6xl">
              Kwv Tij Hmoob Xyooj
            </h1>
            <p className="mt-3 text-white/85 md:text-lg">
              ລະບົບຄຸ້ມຄອງຂໍ້ມູນຕະກູນ — ສະມາຊິກ, ຄະນະນຳ, ກິດຈະກຳ, ຂ່າວສານ ແລະ ກອງທຶນ
            </p>
            {currentSlide && (
              <button
                type="button"
                onClick={() => navigate({ to: "/news" })}
                className="mt-5 line-clamp-1 border-l-2 border-gold pl-3 text-left text-base hover:text-gold-light"
              >
                {currentSlide.title}
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {heroSlides.length > 1 &&
              heroSlides.map((n, i) => (
                <button
                  key={n.id}
                  type="button"
                  aria-label={`ຮູບທີ ${i + 1}`}
                  onClick={() => setSlide(i)}
                  className={cn(
                    "h-3 w-3 rounded-full transition-all",
                    i === slide ? "scale-125 bg-gold-light" : "bg-white/80 hover:bg-white",
                  )}
                />
              ))}
            <span className="h-6 w-px bg-white/60" />
            <Link to="/news" className="flex items-center gap-2 text-sm hover:text-gold-light">
              ຂ່າວທັງໝົດ <span className="h-px w-6 bg-current" />
            </Link>
          </div>
        </div>
      </section>

      <div className={cn(wrap, "space-y-4 pt-10")}>
        {/* Things worth knowing */}
        {(nextEvent || urgentNews || (overdue && overdue.rows > 0) || dataChecks.length > 0) && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {nextEvent && (
              <button
                type="button"
                onClick={() => navigate({ to: "/activities" })}
                className="flex items-start gap-3 border border-primary/30 bg-primary/5 p-3 text-left transition hover:bg-primary/10"
              >
                <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold text-primary">
                    ກິດຈະກຳຕໍ່ໄປ · {relativeDay(nextEvent.date)}
                  </span>
                  <span className="block truncate text-sm font-semibold">{nextEvent.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {formatLaoDate(nextEvent.date)}
                    {nextEvent.location ? ` · ${nextEvent.location}` : ""}
                  </span>
                </span>
              </button>
            )}
            {urgentNews && (
              <button
                type="button"
                onClick={() => navigate({ to: "/news" })}
                className={`flex items-start gap-3 border p-3 text-left transition hover:bg-muted/50 ${urgentNews.urgent ? "border-rose-200 bg-rose-50/50 dark:bg-rose-950/20" : "border-amber-200 bg-amber-50/40 dark:bg-amber-950/20"}`}
              >
                <Megaphone
                  className={`mt-0.5 h-5 w-5 shrink-0 ${urgentNews.urgent ? "text-rose-600" : "text-amber-600"}`}
                />
                <span className="min-w-0">
                  <span
                    className={`block text-[11px] font-semibold ${urgentNews.urgent ? "text-rose-700" : "text-amber-700"}`}
                  >
                    {urgentNews.urgent ? "ປະກາດດ່ວນ" : "ປະກາດສຳຄັນ"} · {dmy(urgentNews.date)}
                  </span>
                  <span className="line-clamp-2 text-sm font-semibold">{urgentNews.title}</span>
                </span>
              </button>
            )}
            {overdue && overdue.rows > 0 && (
              <button
                type="button"
                onClick={() => navigate({ to: "/donation-tracking" })}
                className="flex items-start gap-3 border border-destructive/30 bg-destructive-subtle p-3 text-left transition hover:opacity-90"
              >
                <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold text-destructive">ຄ້າງຈ່າຍ</span>
                  <span className="block text-sm font-semibold tabular-nums">
                    {formatKip(overdue.amount)}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {overdue.people} ຄົນ · {overdue.rows} ລາຍການ
                  </span>
                </span>
              </button>
            )}
            {dataChecks.length > 0 && (
              <div className="flex items-start gap-3 border border-amber-200 bg-amber-50/40 p-3 dark:bg-amber-950/20">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold text-amber-700">ຂໍ້ມູນທີ່ຄວນກວດ</span>
                  {dataChecks.map((c) => (
                    <span key={c} className="block text-xs text-foreground/80">
                      {c}
                    </span>
                  ))}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Quick actions */}
        {visibleQuickActions.length > 0 && (
          <div className="quick-actions flex flex-wrap gap-2">
            {visibleQuickActions.map((a, i) => (
              <button
                key={i}
                onClick={() =>
                  navigate({ to: a.to, search: "search" in a ? a.search : undefined } as never)
                }
                className="inline-flex items-center gap-2 border border-primary/40 bg-card px-4 py-2 text-sm text-primary transition-colors hover:bg-primary hover:text-white"
              >
                <span className="h-3.5 w-3.5">{icons[a.icon] || icons.plus}</span>
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── News + announcements ── */}
      <section className="py-14">
        <div
          className={cn(
            wrap,
            "grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-0",
          )}
        >
          <div className="min-w-0 lg:border-r lg:pr-8">
            <PortalHeading flush title="ຂ່າວສານ" subtitle="Clan News" to="/news" />
            {!featured ? (
              <div className="flex flex-col items-center gap-2 py-14 text-center text-muted-foreground">
                <Newspaper className="h-10 w-10 opacity-40" />
                <p className="text-sm">ຍັງບໍ່ມີຂ່າວ</p>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate({ to: "/news" })}
                  className="group relative mt-7 block aspect-[16/9] w-full overflow-hidden text-left"
                >
                  <NewsImage src={featured.image} label={featured.cat} big />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-6 pb-6 pt-20 text-white sm:px-8">
                    <span className="mb-2 block text-sm text-gold-light">
                      【{featured.cat}】 {formatLaoDate(featured.date)} · ໂດຍ {featured.author}
                    </span>
                    <span className="block text-xl font-bold leading-snug group-hover:text-gold-light md:text-2xl">
                      {featured.title}
                    </span>
                    {featured.summary && (
                      <span className="mt-3 line-clamp-2 border-t border-white/40 pt-3 text-sm text-white/85">
                        {featured.summary}
                      </span>
                    )}
                  </span>
                </button>
                {moreNews.length > 0 && (
                  <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3">
                    {moreNews.slice(0, 2).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => navigate({ to: "/news" })}
                        className="group self-start text-left"
                      >
                        <span className="relative block aspect-[16/10] overflow-hidden">
                          <NewsImage src={n.image} label={n.cat} />
                          <DateTile
                            date={n.date}
                            className="absolute bottom-0 left-0 w-16 py-1.5"
                          />
                        </span>
                        <span className="mt-3 line-clamp-2 border-l-2 border-primary pl-2.5 text-[15px] leading-snug group-hover:text-primary">
                          {n.title}
                        </span>
                        <span className="mt-1.5 block pl-3 text-xs text-muted-foreground">
                          {n.cat} · ໂດຍ {n.author}
                        </span>
                      </button>
                    ))}
                    <ul className="divide-y">
                      {moreNews.slice(2, 5).map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => navigate({ to: "/news" })}
                            className="w-full py-3 text-left first:pt-0"
                          >
                            <span className="line-clamp-2 border-l-2 border-primary pl-2.5 text-[15px] leading-relaxed hover:text-primary">
                              {n.title}
                            </span>
                            <span className="mt-1 block pl-3 text-xs text-muted-foreground tabular-nums">
                              {n.cat} · {dmy(n.date)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="min-w-0 lg:pl-8">
            <PortalHeading flush title="ປະກາດ" subtitle="Announcements" to="/news" />
            {announcements.length === 0 ? (
              empty("ຍັງບໍ່ມີປະກາດ")
            ) : (
              <div className="mt-7 space-y-6">
                {announcements.map((n, i) =>
                  i === 0 ? (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => navigate({ to: "/news" })}
                      className="group relative block aspect-[16/9] w-full overflow-hidden text-left"
                    >
                      <NewsImage src={n.image} label={n.category} big />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-4 pt-14 text-white">
                        <span className="block text-sm">
                          【{n.urgent ? "ດ່ວນ" : n.category}】{" "}
                          <span className="tabular-nums">{dmy(n.date)}</span>
                        </span>
                        <span className="mt-1 line-clamp-2 block font-bold group-hover:text-gold-light">
                          {n.title}
                        </span>
                      </span>
                    </button>
                  ) : (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => navigate({ to: "/news" })}
                      className="block w-full text-left"
                    >
                      <span className="block text-sm text-primary">
                        【{n.urgent ? "ດ່ວນ" : n.category}】{" "}
                        <span className="tabular-nums">{dmy(n.date)}</span>
                      </span>
                      <span className="mt-1 line-clamp-2 block text-base leading-relaxed hover:text-primary">
                        {n.title}
                      </span>
                    </button>
                  ),
                )}
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* ── Purple band: leadership, with the next event in a gold box ── */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="relative min-h-[380px] overflow-hidden bg-primary-subtle">
          {bandImage ? (
            <img src={bandImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <Emblem className="absolute left-1/2 top-1/2 h-3/4 w-auto -translate-x-1/2 -translate-y-1/2 text-primary/15" />
          )}
          <div className="absolute bottom-0 right-0 w-full max-w-[380px] bg-gold-deep p-7 text-white">
            <PortalHeading flush light title="ກິດຈະກຳຕໍ່ໄປ" subtitle="Upcoming" />
            {nextEvent ? (
              <div className="mt-4">
                <p className="line-clamp-2 text-lg font-bold">{nextEvent.title}</p>
                <p className="mt-1 text-sm text-white/90">
                  {formatLaoDate(nextEvent.date)}
                  {nextEvent.location ? ` · ${nextEvent.location}` : ""}
                </p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-white/90">ຍັງບໍ່ມີກິດຈະກຳທີ່ກຳລັງຈະຈັດ</p>
            )}
            <div className="mt-5 flex justify-end">
              <MoreLink to="/activities" light />
            </div>
          </div>
        </div>

        <div className="portal-stripes px-6 py-12 text-white sm:px-10 lg:px-14">
          <PortalHeading flush light title="ຄະນະນຳ" subtitle="Clan Leadership" to="/leadership" />
          {!mainLeader ? (
            empty("ຍັງບໍ່ມີຂໍ້ມູນ", true)
          ) : (
            <>
              <div className="mt-8 flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 sm:pl-6">
                  <p className="text-2xl">{mainLeader.name}</p>
                  <span className="mt-4 block h-0.5 w-14 bg-gold-light" />
                  <p className="mt-4 text-gold-light">{mainLeader.position}</p>
                  <p className="mt-2 line-clamp-4 text-sm leading-7 text-white/85">
                    {mainLeader.bio ||
                      [mainLeader.gen, mainLeader.branch].filter(Boolean).join(" · ")}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      mainLeader.linked
                        ? navigate({ to: "/members", search: { member: mainLeader.id } })
                        : navigate({ to: "/leadership" })
                    }
                    className="mt-5 inline-flex items-center gap-3 text-sm text-gold-light hover:text-white"
                  >
                    ເບິ່ງລາຍລະອຽດ <span className="h-px w-6 bg-current" />
                  </button>
                </div>
                <PersonAvatar
                  name={mainLeader.name}
                  photo={mainLeader.photo}
                  initials={mainLeader.initials}
                  onPrimary
                  className="h-52 w-40 !rounded-none text-4xl"
                />
              </div>
              {otherLeaders.length > 0 && (
                <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
                  {otherLeaders.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() =>
                        l.linked
                          ? navigate({ to: "/members", search: { member: l.id } })
                          : navigate({ to: "/leadership" })
                      }
                      className="group flex flex-col items-center gap-3 text-center"
                    >
                      <PersonAvatar
                        name={l.name}
                        photo={l.photo}
                        initials={l.initials}
                        onPrimary
                        className="h-32 w-28 !rounded-b-[45%] !rounded-t-none text-2xl"
                      />
                      <span className="text-sm group-hover:text-gold-light">{l.name}</span>
                      <span className="-mt-2 text-xs text-gold-light">{l.position}</span>
                      {(l.gen || l.branch) && (
                        <span className="-mt-2.5 text-[11px] text-white/60">
                          {[l.gen, l.branch].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ── Activities + elders ── */}
      <section className="bg-brand-50 py-16 dark:bg-muted/30">
        <div className={cn(wrap, "grid grid-cols-1 gap-12 lg:grid-cols-2")}>
          <div className="min-w-0">
            <PortalHeading flush title="ກິດຈະກຳ" subtitle="Clan Activities" to="/activities" />
            {eventsPreview.length === 0 ? (
              empty("ຍັງບໍ່ມີກິດຈະກຳ")
            ) : (
              <>
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2">
                  {eventsPreview.slice(0, 2).map((e, i) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => navigate({ to: "/activities" })}
                      className={cn(
                        "group flex min-h-56 flex-col p-7 text-left",
                        i === 0 ? "bg-primary text-white" : "bg-card",
                      )}
                    >
                      <span
                        className={cn(
                          "mb-3 self-start px-2 py-0.5 text-xs",
                          i === 0 ? "bg-gold-deep text-white" : "bg-primary-subtle text-primary",
                        )}
                      >
                        {e.status === "upcoming" ? "ກຳລັງຈະຈັດ" : "ຈັດແລ້ວ"} · {relativeDay(e.date)}
                      </span>
                      <span className="line-clamp-3 border-l-2 border-current pl-3 text-lg leading-relaxed">
                        {e.title}
                      </span>
                      <span
                        className={cn(
                          "mt-4 text-sm",
                          i === 0 ? "text-white/75" : "text-muted-foreground",
                        )}
                      >
                        ສະຖານທີ່: {e.location || "—"}
                        <br />
                        ຜູ້ເຂົ້າຮ່ວມ: {e.count} ຄົນ
                      </span>
                      <span
                        className={cn(
                          "mt-auto pt-4 text-sm",
                          i === 0 ? "text-gold-light" : "text-primary",
                        )}
                      >
                        {formatLaoDate(e.date)}
                        {e.time ? ` · ${e.time}` : ""}
                      </span>
                    </button>
                  ))}
                </div>
                <ul className="mt-6 space-y-4">
                  {eventsPreview.slice(2).map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => navigate({ to: "/activities" })}
                        className="flex w-full items-center gap-4 text-left"
                      >
                        <DateTile date={e.date} className="w-14 py-1" />
                        <span className="min-w-0">
                          <span className="line-clamp-2 block text-[15px] hover:text-primary">
                            {e.title}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {[e.time, e.location, `${e.count} ຄົນ`].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="min-w-0">
            <PortalHeading flush title="ຜູ້ອາວຸໂສ" subtitle="Clan Elders" to="/elders" />
            {!mainElder ? (
              empty("ຍັງບໍ່ມີຂໍ້ມູນ")
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate({ to: "/elders" })}
                  className="group mt-7 flex w-full items-center gap-6 border-b pb-6 text-left"
                >
                  <PersonAvatar
                    name={mainElder.name}
                    photo={mainElder.photo}
                    initials={mainElder.initials}
                    className="h-44 w-36 !rounded-none text-3xl"
                  />
                  <span className="min-w-0">
                    <span className="block text-xl leading-relaxed group-hover:text-primary">
                      {mainElder.name}
                    </span>
                    <span className="mt-3 block text-sm text-primary">
                      {[mainElder.role, mainElder.gen].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </button>
                <ul className="mt-5 space-y-4">
                  {otherElders.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => navigate({ to: "/elders" })}
                        className="w-full border-l-2 border-primary pl-3 text-left text-[15px] hover:text-primary"
                      >
                        {e.name}
                        <span className="text-muted-foreground">
                          {" "}
                          — {[e.role, e.gen].filter(Boolean).join(" · ")}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Gold band: finance ── */}
      <section className="relative py-16">
        <div className="absolute inset-x-0 top-0 h-[62%] bg-gold-soft" />
        <div className={cn(wrap, "relative")}>
          <PortalHeading flush center title="ສະຫຼຸບການເງິນ" subtitle="Clan Finance" />
          {!canSeeMoney ? (
            <div className="mx-auto mt-10 max-w-2xl bg-card p-6 shadow-lg">
              <FinanceUnavailable state={finState} compact />
            </div>
          ) : (
            <>
              <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
                {[
                  { label: "ຍອດຄົງເຫຼືອ", value: formatKip(balance) },
                  { label: "ລາຍຮັບ", value: formatKip(income) },
                  { label: "ລາຍຈ່າຍ", value: formatKip(expense) },
                  { label: "ທຸລະກຳ", value: String(txns.length) },
                ].map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    onClick={() => navigate({ to: "/finance" })}
                    className="bg-gradient-to-br from-brand-800 to-brand-600 px-4 py-8 text-center text-white shadow-lg transition-transform hover:-translate-y-1"
                  >
                    <span className="block text-sm text-white/80">{f.label}</span>
                    <span className="mt-2 block font-serif text-xl font-bold tabular-nums sm:text-2xl">
                      {f.value}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-3 sm:grid-cols-2">
                {recentTxns.map((t, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 border-b py-2">
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{t.desc}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {dmy(t.date)}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${t.type === "in" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}
                    >
                      {t.amount}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="mt-8 flex justify-center">
            <MoreLink to="/finance" />
          </div>
        </div>
      </section>

      {/* ── Clan in numbers ── */}
      <section className="py-16">
        <div className={cn(wrap, "grid grid-cols-1 items-center gap-10 lg:grid-cols-[220px_1fr]")}>
          <div>
            <PortalHeading flush title="ສະຖິຕິຕະກູນ" subtitle="Clan in Numbers" />
            <div className="mt-5 flex items-center gap-1">
              <span className="h-3 w-3 rounded-full bg-gold" />
              <span className="h-px w-2 border-t border-dashed border-primary" />
              <span className="h-3 w-3 rounded-full bg-primary" />
              <span className="h-px w-2 border-t border-dashed border-primary" />
              <span className="h-3 w-3 rounded-full bg-gold" />
            </div>
          </div>
          <div className="relative">
            <span className="absolute inset-x-0 top-1/2 hidden border-t border-dashed border-primary/50 lg:block" />
            <div className="relative grid grid-cols-2 justify-items-center gap-6 sm:grid-cols-3 lg:grid-cols-6">
              {stats.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => navigate({ to: s.to })}
                  className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-dashed border-primary bg-background px-3 text-center transition-colors hover:bg-primary-subtle"
                >
                  <span className="font-serif text-4xl font-bold text-primary tabular-nums">
                    {s.value}
                  </span>
                  <span className="mt-1 text-sm">{s.label}</span>
                  <span className="line-clamp-1 text-[10px] text-muted-foreground">{s.growth}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className={cn(wrap, "mt-12 grid grid-cols-1 gap-10 md:grid-cols-3")}>
          <div>
            <p className="mb-3 border-l-2 border-primary pl-2.5 text-sm text-primary">
              ສະມາຊິກຕາມ Phaj
            </p>
            <BarChart data={monthData} />
          </div>
          <div>
            <p className="mb-3 border-l-2 border-primary pl-2.5 text-sm text-primary">ສັດສ່ວນເພດ</p>
            <div className="flex items-center gap-5">
              <DonutChart segments={genderData} />
              <div className="space-y-1.5 text-sm">
                {genderData.map((g) => (
                  <div key={g.label} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: g.color }} />
                    {g.label}
                    <span className="font-semibold tabular-nums">{g.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div>
            <p className="mb-3 border-l-2 border-primary pl-2.5 text-sm text-primary">
              ກິດຈະກຳ 6 ເດືອນຍ້ອນຫຼັງ
            </p>
            <BarChart data={monthsArr} />
          </div>
        </div>
      </section>

      {/* ── New members ── */}
      <section className="pb-16">
        <div className={wrap}>
          <PortalHeading flush title="ສະມາຊິກໃໝ່" subtitle="New Members" to="/members" />
          {recentMembers.length === 0 ? (
            empty("ຍັງບໍ່ມີຂໍ້ມູນ")
          ) : (
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigate({ to: "/members", search: { member: m.id } })}
                  className="group relative overflow-hidden border border-gold/60 bg-card px-7 py-6 text-left transition-shadow hover:shadow-md"
                >
                  <span className="block text-base group-hover:text-primary">{m.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {[m.gen, m.role].filter(Boolean).join(" · ")}
                  </span>
                  <svg
                    viewBox="0 0 200 40"
                    className="absolute -bottom-1 right-0 h-10 w-48 text-gold"
                    fill="none"
                    stroke="currentColor"
                    aria-hidden
                  >
                    <path d="M0 38 C40 38 60 10 100 10 S160 38 200 30" strokeWidth="1.5" />
                    <path d="M20 40 C55 40 75 18 110 18 S165 40 200 36" strokeWidth="1" />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Quick links on a dashed line ── */}
      <section className="bg-gradient-to-b from-background to-brand-50 pb-20 pt-6 dark:to-muted/30">
        <div className="relative">
          <span className="absolute inset-x-0 bottom-2.5 border-t border-dashed border-primary/60" />
          <div className={cn(wrap, "relative flex justify-between gap-2 overflow-x-auto")}>
            {[
              { label: "ສະມາຊິກ", to: "/members" },
              { label: "ຄະນະນຳ", to: "/leadership" },
              { label: "ຜູ້ອາວຸໂສ", to: "/elders" },
              { label: "ກິດຈະກຳ", to: "/activities" },
              { label: "ການເງິນ", to: "/finance" },
              { label: "ກອງທຶນ", to: "/fund-contributors" },
            ].map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="group flex shrink-0 flex-col items-center gap-5"
              >
                <span className="font-serif text-lg font-bold text-primary group-hover:text-gold-deep sm:text-xl">
                  {q.label}
                </span>
                <span className="h-5 w-5 rounded-full border border-dashed border-primary bg-background group-hover:bg-gold" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
