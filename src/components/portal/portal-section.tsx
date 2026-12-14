// University-portal section: a large serif title with a short rule and an
// English subtitle under it, and a round "ເບິ່ງທັງໝົດ" link on the right.
// Used across the pages so every block of content reads the same way.
import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PortalSection({
  title,
  subtitle,
  to,
  search,
  linkLabel = "ເບິ່ງທັງໝົດ",
  actions,
  children,
  className,
  bodyClassName,
  flush = false,
}: {
  title: ReactNode;
  /** Small English line under the title. */
  subtitle?: string;
  /** Route for the "ເບິ່ງທັງໝົດ" link. */
  to?: string;
  search?: Record<string, unknown>;
  linkLabel?: string;
  /** Extra controls next to (or instead of) the link. */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** No card around the body — for sections that hold their own cards. */
  flush?: boolean;
}) {
  return (
    <section className={cn(flush ? "" : "overflow-hidden border bg-card", className)}>
      <PortalHeading
        title={title}
        subtitle={subtitle}
        to={to}
        search={search}
        linkLabel={linkLabel}
        actions={actions}
        flush={flush}
      />
      <div className={cn(flush ? "pt-6" : "p-5 sm:p-6", bodyClassName)}>{children}</div>
    </section>
  );
}

export function MoreLink({
  to,
  search,
  label = "ເບິ່ງທັງໝົດ",
  light = false,
}: {
  to: string;
  search?: Record<string, unknown>;
  label?: string;
  /** On a purple background. */
  light?: boolean;
}) {
  return (
    <Link
      to={to as never}
      search={search as never}
      className={cn(
        "group inline-flex shrink-0 items-center gap-2 text-sm",
        light ? "text-white" : "text-primary",
      )}
    >
      <span className="relative flex items-center">
        <span className={cn("h-px w-4", light ? "bg-white/70" : "bg-primary/60")} />
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full transition-transform group-hover:scale-110",
            light ? "bg-white text-primary" : "bg-primary text-white",
          )}
        >
          <BookOpen className="h-4 w-4" />
        </span>
        <span className={cn("h-px w-4", light ? "bg-white/70" : "bg-primary/60")} />
      </span>
      {label}
    </Link>
  );
}

export function PortalHeading({
  title,
  subtitle,
  to,
  search,
  linkLabel = "ເບິ່ງທັງໝົດ",
  actions,
  flush = false,
  light = false,
  center = false,
}: {
  title: ReactNode;
  subtitle?: string;
  to?: string;
  search?: Record<string, unknown>;
  linkLabel?: string;
  actions?: ReactNode;
  flush?: boolean;
  /** White text, for purple bands. */
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-3",
        flush ? "" : "px-5 pt-5 sm:px-6",
        center && "justify-center text-center",
      )}
    >
      <div>
        <h2
          className={cn(
            "font-serif text-2xl font-bold leading-tight sm:text-[2rem]",
            light ? "text-white" : "text-primary",
          )}
        >
          {title}
        </h2>
        <p
          className={cn(
            "mt-1.5 flex items-center gap-2.5 text-[13px]",
            light ? "text-white/85" : "text-primary",
            center && "justify-center",
          )}
        >
          <span className={cn("h-0.5 w-7", light ? "bg-white" : "bg-primary")} />
          {subtitle}
        </p>
      </div>
      {(actions || to) && (
        <div className="flex min-w-0 items-center gap-3">
          {actions}
          {to && <MoreLink to={to} search={search} label={linkLabel} light={light} />}
        </div>
      )}
    </div>
  );
}
