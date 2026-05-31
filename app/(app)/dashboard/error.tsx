"use client";

// NSEW Phase 2 Frontend — Dashboard route-level error boundary (task 14.1)
//
// The `error.tsx` boundary for the `/dashboard` segment (Requirement 20.2). It
// MUST be a Client Component (Next.js contract) and receives the thrown `error`
// plus a `reset()` function to retry rendering the segment. It delegates to the
// shared `ErrorState`, wiring the retry button to `reset()`.
//
// No `any` is used (Requirement 1.8).

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/ErrorState";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error to the console for debugging; no real logging backend
    // exists in this frontend-only build.
    console.error("Dashboard segment error:", error);
  }, [error]);

  return (
    <div className="w-full max-w-6xl">
      <ErrorState
        title="We couldn't load your dashboard"
        message="Something went wrong while preparing your announcements and activity. Please try again."
        reset={reset}
      />
    </div>
  );
}

