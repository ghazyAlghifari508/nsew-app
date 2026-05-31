// NSEW Phase 2 Frontend — Log detail loading state (`/logs/[id]`, task 15.2)
//
// Route-segment Loading_Skeleton shown while the segment is loading (R8.7,
// R20.1). A Server Component that mirrors the detail layout (title + paragraph
// lines + a block) rather than a plain spinner. The client island additionally
// renders an inline skeleton during the brief store-hydration phase, so the
// loading experience is consistent whether the wait is route- or hydration-bound.

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function LogDetailLoading() {
  return (
    <div className="w-full max-w-6xl">
      <LoadingSkeleton variant="detail" rows={4} />
    </div>
  );
}
