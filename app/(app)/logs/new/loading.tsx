// NSEW Phase 2 Frontend — New Log route-level loading state (task 16.1)
//
// Rendered by Next.js while the `/logs/new` segment is loading (Requirement
// 20.1). A Server Component: it renders the shared `LoadingSkeleton` using the
// "form" variant so the placeholder mirrors the New Log form's single-column
// field stack rather than a generic spinner. No `any` is used (Requirement 1.8).

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function NewLogLoading() {
  return (
    <div className="w-full max-w-6xl">
      {/* Page-header placeholder */}
      <div className="mb-6 border-b pb-4">
        <LoadingSkeleton variant="form" rows={1} className="max-w-xs" />
      </div>
      {/* Form field placeholders (type, content, visibility, tags) */}
      <LoadingSkeleton variant="form" rows={4} />
    </div>
  );
}

