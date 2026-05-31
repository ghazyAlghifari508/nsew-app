"use client";

// NSEW Phase 2 Frontend — Settings route-level error boundary (task 23.1)
//
// The `error.tsx` boundary for the `/settings` segment (Requirement 20.2). It
// MUST be a Client Component (Next.js contract) and receives the thrown `error`
// plus a `reset()` function to retry rendering the segment. It delegates to the
// shared `ErrorState`, wiring the retry button to `reset()`.
//
// No `any` is used (Requirement 1.8).

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/ErrorState";

export default function SettingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error to the console for debugging; no real logging backend
    // exists in this frontend-only build.
    console.error("Settings segment error:", error);
  }, [error]);

  return (
    <div className="w-full max-w-4xl">
      <ErrorState
        title="We couldn't load your settings"
        message="Something went wrong while preparing your notification preferences. Please try again."
        reset={reset}
      />
    </div>
  );
}
