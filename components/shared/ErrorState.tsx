"use client";

// NSEW Phase 2 Frontend — ErrorState (task 10.1)
//
// The content rendered by route-segment `error.tsx` boundaries (Requirement
// 20.2): a message indicating a failure occurred plus a control that retries
// the failed operation. It is a Client Component because it renders an
// interactive retry Button and is designed to receive the `reset()` function
// that Next.js passes to `error.tsx`.
//
// Anti AI Slop: a single lucide icon (never emoji), restrained styling, no
// oversized heading/shadow/gradient (Requirement 21). No `any` (Requirement 1.8).

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  /** Heading for the error. Defaults to a generic message. */
  title?: string;
  /** Supporting text. Defaults to a generic retry hint. */
  message?: string;
  /**
   * Retry handler. When provided (e.g. the `reset` from a Next.js `error.tsx`
   * boundary), a "Try again" button is rendered and wired to it.
   */
  reset?: () => void;
  /** Label for the retry control. Defaults to "Try again". */
  retryLabel?: string;
  /** Optional extra classes for the wrapper. */
  className?: string;
}

/**
 * Renders a friendly error state with an optional retry control. Intended to be
 * used directly inside `error.tsx`:
 *
 *   "use client";
 *   export default function Error({ reset }: { error: Error; reset: () => void }) {
 *     return <ErrorState reset={reset} />;
 *   }
 */
export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this section. Please try again.",
  reset,
  retryLabel = "Try again",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center",
        className,
      )}
      data-testid="error-state"
    >
      <span
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive"
        aria-hidden
      >
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      {reset && (
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => reset()}
        >
          <RefreshCw className="h-4 w-4" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
