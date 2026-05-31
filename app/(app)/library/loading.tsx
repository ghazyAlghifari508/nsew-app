// NSEW Phase 2 Frontend — Library list loading skeleton (`/library`, task 19.1)
//
// Route-segment loading UI (Requirements 13.8, 20.1): a content-mirroring
// Loading_Skeleton shown while the segment is loading, instead of a blank
// screen or a plain spinner. It mirrors the page's list-forward layout — a
// stack of row-shaped blocks — using the shared `LoadingSkeleton` "list"
// variant. Server Component (no client hooks).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function LibraryLoading() {
  return (
    <div className="w-full max-w-6xl space-y-6">
      <LoadingSkeleton variant="list" rows={6} />
    </div>
  );
}

