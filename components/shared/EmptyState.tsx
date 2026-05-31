// NSEW Phase 2 Frontend — EmptyState (task 10.1)
//
// Friendly placeholder shown when a list/section has no data, or when a
// requested detail record is not found (Requirements 20.3, 8.6, 14.7). A Server
// Component by default: it renders static markup and accepts a lucide icon
// component plus an optional `action` node. It uses no client hooks; any
// interactive `action` passed in is itself responsible for being a client
// island where needed.
//
// Anti AI Slop: a single lucide icon (never emoji), restrained neutral styling,
// no oversized heading, no decorative gradient or heavy shadow (Requirement 21).

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  /** Short, scannable heading describing the empty condition. */
  title: string;
  /** Optional supporting text explaining why nothing is shown / what to do. */
  message?: string;
  /**
   * A lucide icon component (e.g. `Inbox`, `Search`, `FileQuestion`).
   * Defaults to `Inbox`. Pass `null` to render no icon at all (R21.1 allows
   * elements with no icon).
   */
  icon?: LucideIcon | null;
  /** Optional suggested next action (e.g. a Button or Link). */
  action?: ReactNode;
  /** Optional extra classes for the wrapper. */
  className?: string;
}

/**
 * Renders a centered, friendly empty/not-found state. The icon is purely
 * decorative (`aria-hidden`); the `title` carries the meaning.
 */
export function EmptyState({
  title,
  message,
  icon = Inbox,
  action,
  className,
}: EmptyStateProps) {
  const Icon = icon;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center",
        className,
      )}
      data-testid="empty-state"
    >
      {Icon !== null && (
        <span
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground"
          aria-hidden
        >
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {message && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
