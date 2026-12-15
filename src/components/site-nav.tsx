// University-portal chrome: emblem + name, large white section links (groups
// open a dropdown), a round menu button that opens the full menu on the right,
// the blue footer and the back-to-top button.
import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUp, Calendar, ChevronDown, Home, Menu, Newspaper, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

// Every URL is unchanged from the old sidebar, so bookmarks and RBAC rules keep working.
export const NAV_GROUPS = [
  { label: "ໜ້າຫຼັກ", en: "Home", items: [{ title: "ໜ້າຫຼັກ", url: "/dashboard" }] },
  {
    label: "ຕະກູນ",
    en: "The Clan",
    items: [
      { title: "ສະມາຊິກ", url: "/members" },
      { title: "ຄະນະນຳ", url: "/leadership" },
      { title: "ຜູ້ອາວຸໂສ", url: "/elders" },
    ],
  },
  { label: "ກິດຈະກຳ", en: "Activities", items: [{ title: "ກິດຈະກຳ", url: "/activities" }] },
  { label: "ຂ່າວສານ", en: "News & Announcements", items: [{ title: "ຂ່າວສານ", url: "/news" }] },
  { label: "ການເງິນ", en: "Finance", items: [{ title: "ການເງິນ", url: "/finance" }] },
  {
    label: "ກອງທຶນ",
    en: "Clan Fund",
    items: [
      { title: "ຜູ້ເຂົ້າຮ່ວມກອງທຶນ", url: "/fund-contributors" },
      { title: "ຕິດຕາມການບໍລິຈາກ", url: "/donation-tracking" },
    ],
  },
] as const;

type NavLink = { readonly title: string; readonly url: string };
const FOOTER_COLS: { label: string; items: readonly NavLink[] }[] = [
  { label: "ຕະກູນ", items: NAV_GROUPS[1].items },
  { label: "ກອງທຶນ", items: NAV_GROUPS[5].items },
  { label: "ຂ່າວ ແລະ ກິດຈະກຳ", items: [NAV_GROUPS[2].items[0], NAV_GROUPS[3].items[0]] },
  { label: "ການເງິນ", items: NAV_GROUPS[4].items },
];

function useIsActive() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (url: string) => path === url || (url === "/dashboard" && path === "/");
}

/** Shield emblem with the clan tree. */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 72" className={className} fill="none" aria-hidden>
      <path
        d="M4 6h56v30c0 18-13 28-28 33C17 64 4 54 4 36V6Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M32 16 20 34h7l-9 12h10v8h8v-8h10l-9-12h7L32 16Z" fill="currentColor" />
      <path d="M4 14h56" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function SiteBrand({ className, large = false }: { className?: string; large?: boolean }) {
  return (
    <Link
      to="/dashboard"
      className={cn("flex min-w-0 items-center gap-2 text-white sm:gap-3", className)}
    >
      <Emblem
        className={cn(
          "shrink-0 transition-all",
          large ? "h-9 w-8 sm:h-12 sm:w-11 lg:h-16 lg:w-14" : "h-9 w-8 sm:h-11 sm:w-10",
        )}
      />
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-serif font-bold leading-tight tracking-wide transition-all sm:truncate",
            large ? "text-[15px] sm:text-lg lg:text-[1.65rem]" : "text-[15px] sm:text-lg",
          )}
        >
          Kwv Tij Hmoob Xyooj
        </span>
        <span className="block truncate text-[10px] uppercase tracking-[0.18em] opacity-85">
          ລະບົບຄຸ້ມຄອງຕະກູນ
        </span>
      </span>
    </Link>
  );
}

export function TopNav({ large = false }: { large?: boolean }) {
  const isActive = useIsActive();
  const item = cn(
    "relative inline-flex items-center gap-1 px-3 py-2 font-bold text-white outline-none transition-colors hover:text-gold-light xl:px-3.5",
    "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-gold-light after:transition-transform hover:after:scale-x-100",
    large ? "text-[19px]" : "text-[17px]",
  );
  const active = "text-gold-light after:scale-x-100";
  return (
    <nav aria-label="ເມນູຫຼັກ" className="hidden items-center lg:flex">
      {NAV_GROUPS.map((g) => {
        const on = g.items.some((i) => isActive(i.url));
        if (g.items.length === 1) {
          return (
            <Link key={g.label} to={g.items[0].url} className={cn(item, on && active)}>
              {g.label}
            </Link>
          );
        }
        return (
          <DropdownMenu key={g.label} modal={false}>
            <DropdownMenuTrigger className={cn(item, on && active)}>
              {g.label} <ChevronDown className="h-4 w-4 opacity-80" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="min-w-48 rounded-xl border-0 border-t-[3px] border-t-gold-light bg-brand-800/95 p-1 text-white"
            >
              {g.items.map((i) => (
                <DropdownMenuItem
                  key={i.url}
                  asChild
                  className="rounded-lg px-4 py-2.5 text-[15px] text-white focus:bg-white/10 focus:text-gold-light"
                >
                  <Link to={i.url} className={cn(isActive(i.url) && "text-gold-light")}>
                    {i.title}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      })}
    </nav>
  );
}

/** Round menu button on the far right; opens every page in a purple panel. */
export function MenuSheet({ pill = false }: { pill?: boolean }) {
  const [open, setOpen] = useState(false);
  const isActive = useIsActive();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="ເປີດເມນູ"
          className={cn(
            "flex shrink-0 items-center justify-center text-white transition-colors hover:text-gold-light",
            pill ? "h-10 w-12 rounded-l-full bg-brand-800 pl-1 sm:w-16 lg:-mr-12" : "h-10 w-10",
          )}
        >
          <Menu className="h-7 w-7" strokeWidth={1.75} />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="portal-stripes w-80 overflow-y-auto border-0 p-0 text-white [&>button]:text-white"
      >
        <SheetTitle className="border-b border-white/15 p-6">
          <SiteBrand />
        </SheetTitle>
        <nav aria-label="ເມນູຫຼັກ" className="p-4">
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className="border-b border-white/10 py-2 last:border-0">
              {g.items.length > 1 && (
                <div className="px-3 pb-1 pt-2 font-serif text-lg font-bold text-gold-light">
                  {g.label}
                </div>
              )}
              {g.items.map((i) => (
                <Link
                  key={i.url}
                  to={i.url}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block px-3 py-2.5 text-base transition-colors hover:text-gold-light",
                    g.items.length === 1 && "font-serif text-lg font-bold",
                    isActive(i.url) && "text-gold-light",
                  )}
                >
                  {i.title}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

// Pages that are not in the menu still get a banner.
const EXTRA_PAGES: Record<string, { label: string; en: string }> = {
  "/admin": { label: "ຈັດການຜູ້ໃຊ້", en: "Administration" },
  "/login": { label: "ເຂົ້າລະບົບສະມາຊິກ", en: "Member Sign-in" },
};

/** Inner-page banner: section name, English line, breadcrumb, then a tab per page of the section. */
export function PageBanner({ path }: { path: string }) {
  const group = NAV_GROUPS.find((g) => g.items.some((i) => i.url === path));
  const page = group?.items.find((i) => i.url === path);
  const extra = EXTRA_PAGES[path];
  const label = group?.label ?? extra?.label ?? "Kwv Tij Hmoob Xyooj";
  const en = group?.en ?? extra?.en ?? "";
  const wrap = "mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-11";
  return (
    <div className="print:hidden">
      <section className="portal-stripes relative overflow-hidden text-white">
        {/* two red slanted bars, the banner's accent */}
        <span className="absolute -right-6 top-[46%] h-6 w-[38%] max-w-[420px] -skew-x-[35deg] bg-gold-deep" />
        <span className="absolute -right-6 top-[46%] mt-10 h-6 w-[28%] max-w-[300px] -skew-x-[35deg] bg-gold" />
        <div
          className={cn(
            wrap,
            "relative flex min-h-[240px] flex-col justify-end pb-10 pt-28 lg:min-h-[320px] lg:pt-36",
          )}
        >
          <p className="text-3xl font-bold lg:text-[2.6rem] lg:leading-tight">{label}</p>
          {en && <p className="mt-2 text-sm uppercase tracking-[0.25em] text-gold-light">{en}</p>}
          <nav
            aria-label="ທີ່ຢູ່ປັດຈຸບັນ"
            className="mt-5 flex flex-wrap items-center gap-2 text-sm text-white/85"
          >
            <Home className="h-4 w-4" />
            <Link to="/dashboard" className="hover:text-gold-light">
              ໜ້າຫຼັກ
            </Link>
            <span className="text-white/50">/</span>
            <span className={cn(!page || page.title === label ? "text-gold-light" : "")}>
              {label}
            </span>
            {page && page.title !== label && (
              <>
                <span className="text-white/50">/</span>
                <span className="text-gold-light">{page.title}</span>
              </>
            )}
          </nav>
        </div>
      </section>
      {group && (
        <div className="border-b bg-card shadow-[0_8px_16px_-12px_rgb(0_0_0/0.25)]">
          <nav aria-label={label} className={cn(wrap, "flex overflow-x-auto")}>
            {group.items.map((i) => (
              <Link
                key={i.url}
                to={i.url}
                aria-current={i.url === path ? "page" : undefined}
                className={cn(
                  "relative shrink-0 px-6 py-4 text-[15px] transition-colors after:absolute after:inset-x-4 after:bottom-0 after:h-[3px] after:rounded-full",
                  i.url === path
                    ? "font-bold text-primary after:bg-primary"
                    : "text-muted-foreground hover:text-primary",
                )}
              >
                {i.title}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}

const FOOTER_ICONS = [
  { icon: Users, to: "/members", label: "ສະມາຊິກ" },
  { icon: Calendar, to: "/activities", label: "ກິດຈະກຳ" },
  { icon: Newspaper, to: "/news", label: "ຂ່າວສານ" },
  { icon: Wallet, to: "/finance", label: "ການເງິນ" },
];

export function SiteFooter() {
  return (
    <footer className="print:hidden mt-auto text-white">
      <div className="bg-brand-700">
        <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-10 px-6 py-14 lg:grid-cols-[1fr_auto_1fr] lg:px-11">
          <div className="grid grid-cols-2 gap-x-8 gap-y-6 text-sm leading-7">
            {FOOTER_COLS.map((g) => (
              <div key={g.label}>
                <p className="font-bold">{g.label}</p>
                {g.items.map((i) => (
                  <Link
                    key={i.url}
                    to={i.url}
                    className="block text-white/85 hover:text-gold-light"
                  >
                    {i.title}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <Link to="/dashboard" className="flex flex-col items-center gap-3 text-center text-white">
            <Emblem className="h-28 w-24" />
            <span className="font-serif text-2xl font-bold tracking-wide">Kwv Tij Hmoob Xyooj</span>
            <span className="max-w-xs text-sm leading-6 text-white/75">
              ລະບົບຄຸ້ມຄອງຂໍ້ມູນສະມາຊິກ, ກິດຈະກຳ, ຂ່າວສານ ແລະ ກອງທຶນຂອງຕະກູນ
            </span>
          </Link>
          <div className="flex justify-center gap-4 lg:justify-end">
            {FOOTER_ICONS.map(({ icon: Icon, to, label }) => (
              <Link
                key={to}
                to={to}
                aria-label={label}
                title={label}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 transition-colors hover:bg-white hover:text-primary hover:ring-white"
              >
                <Icon className="h-5 w-5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-brand-900 px-4 py-4 text-center text-xs tracking-wide text-white/85">
        ສະຫງວນລິຂະສິດ © {new Date().getFullYear()} Kwv Tij Hmoob Xyooj · ລະບົບຄຸ້ມຄອງຕະກູນ
      </div>
    </footer>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      aria-label="ກັບຂຶ້ນເທິງ"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="print:hidden fixed bottom-8 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg transition-colors hover:bg-brand-700"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
