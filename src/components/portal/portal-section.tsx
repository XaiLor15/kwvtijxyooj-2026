// Portal section: a bold title marked with two slanted bars, an English
// subtitle under it, and a "ເບິ່ງທັງໝົດ →" link on the right.
// Used across the pages so every block of content reads the same way.
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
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
        "group inline-flex shrink-0 items-center gap-1.5 text-sm font-bold",
        light ? "text-white" : "text-primary",
      )}
    >
      {label}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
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
            "flex items-center gap-3 text-2xl font-bold leading-tight sm:text-[1.75rem]",
            light ? "text-white" : "text-brand-800 dark:text-foreground",
            center && "justify-center",
          )}
        >
          {!center && <SlashMark light={light} />}
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              "mt-1 text-xs font-semibold uppercase tracking-[0.22em]",
              light ? "text-gold-light" : "text-gold",
              !center && "pl-[30px]",
            )}
          >
            {subtitle}
          </p>
        )}
        {center && (
          <span aria-hidden className="mx-auto mt-2 flex w-fit items-center gap-2">
            <span className="h-px w-14 bg-gold/70" />
            <span className="h-1.5 w-1.5 rotate-45 border border-gold" />
            <span className="h-px w-14 bg-gold/70" />
          </span>
        )}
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

/** Two slanted bars that mark a section title. */
function SlashMark({ light }: { light?: boolean }) {
  return (
    <span aria-hidden className="flex shrink-0 -skew-x-[18deg] gap-1">
      <span className={cn("h-6 w-[5px] rounded-sm", light ? "bg-white" : "bg-primary")} />
      <span className="h-6 w-[5px] rounded-sm bg-gold-light" />
    </span>
  );
}
