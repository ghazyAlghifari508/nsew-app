// NSEW Phase 2 Frontend — Settings route-level loading state (task 23.1)
//
// Rendered by Next.js while the `/settings` segment is loading (Requirements
// 19.6, 20.1). A Server Component: it renders the shared `LoadingSkeleton`
// (built from ShadCN Skeleton blocks), mirroring the settings panel's
// label + control layout rather than a generic spinner. No `any` is used
// (Requirement 1.8).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function SettingsLoading() {
  return (
    <div className="w-full max-w-4xl">
      {/* Page-header placeholder */}
      <div className="mb-6 border-b pb-4">
        <LoadingSkeleton variant="form" rows={1} className="max-w-xs" />
      </div>

      {/* Settings panel placeholder: a single label + control row in a card. */}
      <div className="rounded-xl border p-6">
        <LoadingSkeleton variant="form" rows={1} />
      </div>
    </div>
  );
}
