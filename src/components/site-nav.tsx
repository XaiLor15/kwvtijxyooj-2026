// Portal-style top navigation: a purple bar of section links. Groups with more
// than one page open a dropdown; on small screens the same list lives in a sheet.
import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, TreePine } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

// Every URL is unchanged from the old sidebar, so bookmarks and RBAC rules keep working.
export const NAV_GROUPS = [
  { label: "ໜ້າຫຼັກ", items: [{ title: "ໜ້າຫຼັກ", url: "/dashboard" }] },
  {
    label: "ຕະກູນ",
    items: [
      { title: "ສະມາຊິກ", url: "/members" },
      { title: "ຄະນະນຳ", url: "/leadership" },
      { title: "ຜູ້ອາວຸໂສ", url: "/elders" },
    ],
  },
  { label: "ກິດຈະກຳ", items: [{ title: "ກິດຈະກຳ", url: "/activities" }] },
  { label: "ຂ່າວສານ", items: [{ title: "ຂ່າວສານ", url: "/news" }] },
  { label: "ການເງິນ", items: [{ title: "ການເງິນ", url: "/finance" }] },
  {
    label: "ກອງທຶນ",
    items: [
      { title: "ຜູ້ເຂົ້າຮ່ວມກອງທຶນ", url: "/fund-contributors" },
      { title: "ຕິດຕາມການບໍລິຈາກ", url: "/donation-tracking" },
    ],
  },
] as const;

function useIsActive() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (url: string) => path === url || (url === "/dashboard" && path === "/");
}

export function SiteBrand({ className }: { className?: string }) {
  return (
    <Link to="/dashboard" className={cn("flex min-w-0 items-center gap-3", className)}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-current">
        <TreePine className="h-5 w-5" strokeWidth={2} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-base font-bold tracking-tight sm:text-lg">
          Kwv Tij Hmoob Xyooj
        </span>
        <span className="block truncate text-[11px] opacity-80">ລະບົບຄຸ້ມຄອງຕະກູນ</span>
      </span>
    </Link>
  );
}

const barLink =
  "inline-flex h-12 items-center gap-1 border-b-[3px] border-transparent px-4 text-[15px] font-medium text-white/90 transition-colors hover:bg-black/15 hover:text-white";
const barActive = "border-white bg-black/15 text-white";

export function TopNav() {
  const isActive = useIsActive();
  return (
    <nav aria-label="ເມນູຫຼັກ" className="flex items-stretch justify-center">
      {NAV_GROUPS.map((g) => {
        const active = g.items.some((i) => isActive(i.url));
        if (g.items.length === 1) {
          return (
            <Link key={g.label} to={g.items[0].url} className={cn(barLink, active && barActive)}>
              {g.label}
            </Link>
          );
        }
        return (
          <DropdownMenu key={g.label}>
            <DropdownMenuTrigger className={cn(barLink, active && barActive, "outline-none")}>
              {g.label} <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="min-w-44 rounded-none border-t-2 border-t-primary"
            >
              {g.items.map((i) => (
                <DropdownMenuItem key={i.url} asChild>
                  <Link to={i.url} className={cn(isActive(i.url) && "font-semibold text-primary")}>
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

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const isActive = useIsActive();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="ເປີດເມນູ"
          className="h-9 w-9 text-white hover:bg-white/10 hover:text-white md:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0 [&>button]:text-white">
        <SheetTitle className="bg-primary p-4 text-primary-foreground">
          <SiteBrand />
        </SheetTitle>
        <nav aria-label="ເມນູຫຼັກ" className="p-2">
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className="py-1">
              {g.items.length > 1 && (
                <div className="px-3 pb-1 pt-2 text-xs font-semibold text-muted-foreground">
                  {g.label}
                </div>
              )}
              {g.items.map((i) => (
                <Link
                  key={i.url}
                  to={i.url}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block border-l-[3px] border-transparent px-3 py-2.5 text-[15px]",
                    isActive(i.url)
                      ? "border-primary bg-primary-subtle font-semibold text-primary"
                      : "hover:bg-muted",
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

export function SiteFooter() {
  return (
    <footer className="print:hidden mt-auto bg-[oklch(0.27_0.1_328)] text-white/80">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:items-start md:justify-between md:px-6 lg:px-8">
        <SiteBrand className="text-white" />
        <nav
          aria-label="ລິ້ງໃນທ້າຍໜ້າ"
          className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-3"
        >
          {NAV_GROUPS.flatMap((g): readonly { title: string; url: string }[] => g.items).map(
            (i) => (
              <Link key={i.url} to={i.url} className="hover:text-white hover:underline">
                {i.title}
              </Link>
            ),
          )}
        </nav>
      </div>
      <div className="border-t border-white/10 py-3 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Kwv Tij Hmoob Xyooj · ລະບົບຄຸ້ມຄອງຕະກູນ
      </div>
    </footer>
  );
}
