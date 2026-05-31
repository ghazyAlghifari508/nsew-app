// NSEW Phase 2 Frontend — LoadingSkeleton (task 10.1)
//
// Content-mirroring loading placeholder built from ShadCN `Skeleton` blocks
// (Requirement 20.1). Server Component by default — it renders static markup
// with no client hooks or event handlers, so it is safe to use inside
// `loading.tsx` route segments and inline data regions alike.
//
// Variants mirror the rough shape of the content they stand in for, so the
// loading state reads as the page's layout rather than a generic spinner:
//   • "list"  — a stack of row-like blocks (logs, members, notifications).
//   • "cards" — a small set of card-shaped blocks (dashboard sections, library).
//   • "detail" — a title + paragraph lines + a block (log/book detail).
//   • "form"  — label + field pairs (login, new log, settings).
//
// No `any`, lucide-only (no icons needed here), no oversized shadows.

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type LoadingSkeletonVariant = "list" | "cards" | "detail" | "form";

export interface LoadingSkeletonProps {
  /** Which content shape to mirror. Defaults to "list". */
  variant?: LoadingSkeletonVariant;
  /** Number of repeated rows/cards/fields to render. Defaults to 3. */
  rows?: number;
  /** Optional extra classes for the wrapper. */
  className?: string;
}

function ListSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-3" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-lg border p-4"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function CardsSkeleton({ rows }: { rows: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-3 rounded-xl border p-6">
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}

function DetailSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-4" aria-hidden>
      <Skeleton className="h-7 w-1/2" />
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-full" />
        ))}
        <Skeleton className="h-3 w-2/3" />
      </div>
      <Skeleton className="h-40 w-full rounded-lg" />
    </div>
  );
}

function FormSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-5" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-full rounded-md" />
        </div>
      ))}
      <Skeleton className="h-9 w-28 rounded-md" />
    </div>
  );
}

/**
 * Renders a content-mirroring set of `Skeleton` blocks for the given `variant`.
 * Marked `aria-hidden` because it conveys no information to assistive tech; the
 * surrounding region should expose its own loading status where relevant.
 */
export function LoadingSkeleton({
  variant = "list",
  rows = 3,
  className,
}: LoadingSkeletonProps) {
  const count = Math.max(1, rows);

  return (
    <div className={cn("w-full", className)} data-testid="loading-skeleton">
      {variant === "list" && <ListSkeleton rows={count} />}
      {variant === "cards" && <CardsSkeleton rows={count} />}
      {variant === "detail" && <DetailSkeleton rows={count} />}
      {variant === "form" && <FormSkeleton rows={count} />}
    </div>
  );
}
