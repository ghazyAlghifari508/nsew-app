// NSEW Phase 2 Frontend — Notifications loading skeleton (`/notifications`, task 21.1)
//
// Route-segment loading UI (Requirements 16.5, 20.1): a content-mirroring
// Loading_Skeleton shown while the segment is loading, instead of a blank
// screen or a plain spinner. It mirrors the page's list-forward feed — a stack
// of row-shaped blocks — using the shared `LoadingSkeleton` "list" variant.
// Server Component (no client hooks).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function NotificationsLoading() {
  return (
    <div className="w-full max-w-6xl space-y-6">
      <LoadingSkeleton variant="list" rows={6} />
    </div>
  );
}

