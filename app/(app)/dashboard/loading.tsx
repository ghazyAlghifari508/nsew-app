// NSEW Phase 2 Frontend — Dashboard route-level loading state (task 14.1)
//
// Rendered by Next.js while the `/dashboard` segment is loading (Requirement
// 20.1). A Server Component: it renders the shared `LoadingSkeleton` (built from
// ShadCN Skeleton blocks), mirroring the dashboard's editorial two-region
// layout — a primary feed column beside a narrower aside — rather than a generic
// spinner. No `any` is used (Requirement 1.8).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function DashboardLoading() {
  return (
    <div className="w-full max-w-6xl">
      {/* Greeting / page-header placeholder */}
      <div className="mb-6 border-b pb-4">
        <LoadingSkeleton variant="form" rows={1} className="max-w-xs" />
      </div>

      {/* Two-region editorial layout: primary feed + aside (matches content) */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <LoadingSkeleton variant="cards" rows={2} />
          <LoadingSkeleton variant="list" rows={3} />
        </div>
        <div>
          <LoadingSkeleton variant="list" rows={3} />
        </div>
      </div>
    </div>
  );
}

