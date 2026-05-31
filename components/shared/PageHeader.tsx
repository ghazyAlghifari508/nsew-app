// NSEW Phase 2 Frontend — PageHeader (task 10.1)
//
// A consistent page title block used at the top of authenticated pages
// (Requirement 21.4). Server Component by default: static markup, no client
// hooks. Any interactive `actions` passed in are themselves client islands.
//
// Anti AI Slop (Requirement 21): this is deliberately NOT a SaaS hero. The
// title uses a disciplined heading size (text-2xl, well below the text-4xl/36px
// banner heading the requirement forbids), it is left-aligned (not a centered
// hero), there is no full-width banner, no centered oversized CTA, no
// decorative gradient, and no heavy shadow. Optional actions sit inline to the
// right on wider viewports and stack below on small screens.

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  /** The page title (left-aligned, disciplined size). */
  title: string;
  /** Optional one-line description shown beneath the title. */
  description?: string;
  /** Optional actions (e.g. a "New log" Button) shown beside the title. */
  actions?: ReactNode;
  /** Optional extra classes for the wrapper. */
  className?: string;
}

/**
 * Renders a left-aligned title block with an optional description and inline
 * actions. Intentionally restrained to avoid landing-page / hero aesthetics on
 * internal pages.
 */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
