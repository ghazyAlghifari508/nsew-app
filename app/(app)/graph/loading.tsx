// NSEW Phase 2 Frontend — Graph loading skeleton (`/graph`, task 17.1)
//
// Route-segment loading UI (Requirements 11.8, 20.1): a content-mirroring
// Loading_Skeleton shown while the segment is loading, instead of a blank
// screen or a plain spinner. It mirrors the page's shape — a control row plus a
// large chart block — using the shared `LoadingSkeleton` "detail" variant.
// Server Component (no client hooks).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function GraphLoading() {
  return (
    <div className="w-full max-w-6xl space-y-6">
      <LoadingSkeleton variant="detail" rows={4} />
    </div>
  );
}

