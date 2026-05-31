// NSEW Phase 2 Frontend — Admin hub route-level loading state (task 22.1)
//
// Rendered by Next.js while the `/admin` segment is loading (Requirement 20.1).
// A Server Component: it renders the shared `LoadingSkeleton` (built from ShadCN
// Skeleton blocks), mirroring the hub's two-column grid of sub-menu cards rather
// than a generic spinner. No `any` is used (Requirement 1.8).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function AdminLoading() {
  return (
    <div className="w-full max-w-6xl">
      {/* Page-header placeholder */}
      <div className="mb-6 border-b pb-4">
        <LoadingSkeleton variant="form" rows={1} className="max-w-xs" />
      </div>

      {/* Four sub-menu cards in a two-column grid (mirrors the hub layout). */}
      <LoadingSkeleton variant="cards" rows={4} />
    </div>
  );
}

