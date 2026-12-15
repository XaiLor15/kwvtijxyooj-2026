import { useEffect, useMemo, useState } from "react";
import { memberCodes, searchList } from "@/lib/search";
import { useNews } from "@/lib/news-store";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, Calendar, LayoutDashboard, Moon, Search, Sun, Users, Wallet } from "lucide-react";
import {
  BackToTop,
  MenuSheet,
  PageBanner,
  SiteBrand,
  SiteFooter,
  TopNav,
} from "@/components/site-nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import { useAuth, usePermissions } from "@/lib/permissions";
import { Link } from "@tanstack/react-router";
import { LogIn, LogOut, ShieldCheck, User } from "lucide-react";
import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMembers } from "@/lib/members-data";
import { useEvents } from "@/lib/events-store";
import { useTransactions } from "@/lib/treasury-store";
import { buildNotifications } from "@/lib/notifications";

// ---------- Theme toggle (persisted) ----------
function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("theme")) as
      "light" | "dark" | null;
    const initial: "light" | "dark" =
      saved ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* noop */
    }
  };
  return { theme, toggle };
}

// ---------- Global Command Palette (⌘K) ----------
function GlobalSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const pages = [
    { label: "ໜ້າຫຼັກ", to: "/dashboard", icon: LayoutDashboard },
    { label: "ສະມາຊິກ", to: "/members", icon: Users },
    { label: "ກິດຈະກຳ", to: "/activities", icon: Calendar },
    { label: "ການເງິນ", to: "/finance", icon: Wallet },
    { label: "ຄະນະນຳ", to: "/leadership", icon: Users },
    { label: "ຜູ້ອາວຸໂສ", to: "/elders", icon: Users },
    { label: "ຂ່າວສານ", to: "/news", icon: Bell },
    { label: "ຜູ້ເຂົ້າຮ່ວມກອງທຶນ", to: "/fund-contributors", icon: Wallet },
    { label: "ຕິດຕາມການບໍລິຈາກ", to: "/donation-tracking", icon: Wallet },
  ];
  const members = useMembers();
  const events = useEvents();
  const news = useNews();
  const searching = q.trim().length > 0;
  const nameById = useMemo(() => new Map(members.map((m) => [m.id, m.name])), [members]);
  const shownPages = searching ? searchList(pages, q, (p) => [p.label, p.to]) : pages;
  const matched = searching
    ? searchList(members, q, (m) => [
        m.name,
        m.nickname,
        m.role,
        m.village,
        `phaj ${m.gen}`,
        ...memberCodes(m.id),
      ]).slice(0, 8)
    : [];
  const matchedEvents = searching
    ? searchList(events, q, (e) => [e.title, e.location, e.category, e.date]).slice(0, 5)
    : [];
  const matchedNews = searching
    ? searchList(news, q, (n) => [n.title, n.author, n.category, ...(n.tags || [])]).slice(0, 5)
    : [];

  const go = (to: string, search?: Record<string, unknown>) => {
    onOpenChange(false);
    setQ("");
    navigate({ to, search } as never);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} shouldFilter={false}>
      <CommandInput placeholder="ຄົ້ນຫາສະມາຊິກ, ກິດຈະກຳ, ຂ່າວ, ໜ້າ..." value={q} onValueChange={setQ} />
      <CommandList>
        {searching &&
          shownPages.length + matched.length + matchedEvents.length + matchedNews.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              ບໍ່ພົບ “{q.trim()}” — ລອງພິມສັ້ນລົງ ຫຼື ບາງສ່ວນຂອງຊື່
            </div>
          )}
        {matched.length > 0 && (
          <CommandGroup heading="ສະມາຊິກ">
            {matched.map((m) => (
              <CommandItem
                key={m.id}
                value={`member-${m.id}`}
                onSelect={() => go("/members", { member: m.id })}
              >
                <Users className="mr-2 h-4 w-4 text-primary" />
                <span className="font-medium">{m.name}</span>
                <span className="ml-2 truncate text-xs text-muted-foreground">
                  Phaj {m.gen}
                  {m.parent != null && nameById.get(m.parent)
                    ? ` · ລູກ ${nameById.get(m.parent)}`
                    : ""}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {matchedEvents.length > 0 && (
          <CommandGroup heading="ກິດຈະກຳ">
            {matchedEvents.map((e) => (
              <CommandItem
                key={e.id}
                value={`event-${e.id}`}
                onSelect={() => go("/activities", { q: e.title })}
              >
                <Calendar className="mr-2 h-4 w-4 text-primary" />
                <span className="truncate font-medium">{e.title}</span>
                <span className="ml-2 shrink-0 text-xs text-muted-foreground">{e.date}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {matchedNews.length > 0 && (
          <CommandGroup heading="ຂ່າວສານ">
            {matchedNews.map((n) => (
              <CommandItem
                key={n.id}
                value={`news-${n.id}`}
                onSelect={() => go("/news", { id: n.id })}
              >
                <Bell className="mr-2 h-4 w-4 text-primary" />
                <span className="truncate font-medium">{n.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {shownPages.length > 0 && (
          <>
            {searching && <CommandSeparator />}
            <CommandGroup heading="ໜ້າ">
              {shownPages.map((p) => (
                <CommandItem key={p.to} value={`page-${p.to}`} onSelect={() => go(p.to)}>
                  <p.icon className="mr-2 h-4 w-4" />
                  {p.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}

// ---------- Notifications (computed from live data) ----------
function useNotifications() {
  const members = useMembers();
  const events = useEvents();
  const transactions = useTransactions();
  const { isAuthenticated } = usePermissions();
  return useMemo(
    () => buildNotifications({ members, events, transactions, canSeeFinance: isAuthenticated }),
    [members, events, transactions, isAuthenticated],
  );
}

// ---------- Header ----------
function Header({ onOpenSearch, home }: { onOpenSearch: () => void; home: boolean }) {
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Home opens on a full-screen photo: the header sits see-through over it until you scroll.
  // Inner pages keep a solid blue bar above their banner.
  const overHero = home && !scrolled;

  const notifications = useNotifications();
  const navigate = useNavigate();

  return (
    <header
      className={cn(
        "print:hidden fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300",
        overHero
          ? "bg-gradient-to-b from-black/60 via-black/25 to-transparent"
          : "portal-bar shadow-md",
      )}
    >
      <div
        className={cn(
          "flex w-full items-center gap-3 px-4 transition-[height] duration-300 lg:px-12",
          overHero ? "h-24 lg:h-40" : "h-[72px]",
        )}
      >
        <SiteBrand large={overHero} className="mr-auto" />
        <div
          className={cn("flex items-center gap-4", overHero && "lg:flex-col-reverse lg:items-end")}
        >
          <TopNav large={overHero} />
          <div className="flex items-center gap-0.5 [&_button]:text-white/85 [&_button:hover]:bg-white/10 [&_button:hover]:text-white">
            <Button
              variant="ghost"
              size="icon"
              onClick={onOpenSearch}
              aria-label="ຄົ້ນຫາ (⌘K)"
              title="ຄົ້ນຫາ (⌘K)"
              className="h-9 w-9"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative h-9 w-9"
                  aria-label={`ການແຈ້ງເຕືອນ (${notifications.length})`}
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.85} />
                  {notifications.length > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-primary" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>ການແຈ້ງເຕືອນ (7 ມື້)</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.length === 0 && (
                  <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                    ບໍ່ມີການແຈ້ງເຕືອນ
                  </div>
                )}
                {notifications.map((n) => (
                  <DropdownMenuItem
                    key={n.key}
                    className="flex-col items-start gap-0.5"
                    onSelect={() =>
                      navigate({ to: n.to, search: n.search } as unknown as Parameters<
                        typeof navigate
                      >[0])
                    }
                  >
                    <span className="text-sm font-medium">
                      {n.icon} {n.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{n.detail}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="icon"
              className="hidden h-9 w-9 sm:inline-flex"
              onClick={toggle}
              aria-label="theme"
            >
              {theme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.85} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.85} />
              )}
            </Button>
            <SessionControl />
          </div>
        </div>
        <MenuSheet pill={overHero} />
      </div>
    </header>
  );
}

function SessionControl() {
  const { session, logout } = useAuth();
  if (session.role === "guest") {
    return (
      <div className="flex items-center gap-1.5">
        <Link to="/login">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 gap-1.5 border border-white/40 px-2.5 text-white"
          >
            <LogIn className="h-4 w-4" />
            <span className="hidden md:inline">ເຂົ້າລະບົບສະມາຊິກ</span>
          </Button>
        </Link>
      </div>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="user">
          <User className="h-[18px] w-[18px]" strokeWidth={1.85} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">{session.name ?? session.email}</span>
          <span className="text-xs text-muted-foreground">
            {session.role === "admin"
              ? "ຜູ້ດູແລລະບົບ"
              : session.role === "pending"
                ? "ລໍຖ້າອະນຸມັດ (ເບິ່ງໄດ້ຢ່າງດຽວ)"
                : "ສະມາຊິກ"}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {session.role === "admin" && (
          <DropdownMenuItem asChild>
            <Link to="/admin">
              <ShieldCheck className="h-4 w-4 mr-2" /> ຈັດການຜູ້ໃຊ້
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={logout} className="text-destructive">
          <LogOut className="h-4 w-4 mr-2" /> ອອກຈາກລະບົບ
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ---------- Main exported shell ----------
export function AppShell({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const routerPath = useRouterState({ select: (s) => s.location.pathname });
  // Static build: the shell was pre-rendered at "/", so the first render must match "/".
  const [started, setStarted] = useState(!__STATIC_SPA__);
  useEffect(() => setStarted(true), []);
  const path = started ? routerPath : "/";
  const isHome = path === "/dashboard" || path === "/";

  // Bind ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Header home={isHome} onOpenSearch={() => setSearchOpen(true)} />
      {!isHome && <PageBanner path={path} />}
      <main id="main-content" className={cn("flex-1", isHome ? "" : "nju-inner pb-14 pt-8")}>
        {children}
      </main>
      <SiteFooter />
      <BackToTop />
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
