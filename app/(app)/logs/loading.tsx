// NSEW Phase 2 Frontend — Logs list loading skeleton (`/logs`, task 15.1)
//
// Route-segment loading UI (Requirements 7.9, 20.1): a content-mirroring
// Loading_Skeleton shown while the segment is loading, instead of a blank
// screen or a plain spinner. It mirrors the page's list-forward layout — a
// title block plus a stack of row-shaped blocks — using the shared
// `LoadingSkeleton` "list" variant. Server Component (no client hooks).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function LogsLoading() {
  return (
    <div className="w-full max-w-6xl space-y-6">
      <LoadingSkeleton variant="list" rows={6} />
    </div>
  );
}

