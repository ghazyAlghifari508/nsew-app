"use client";

// NSEW Phase 2 Frontend — Log detail error boundary (`/logs/[id]`, task 15.2)
//
// Route-segment Error_State (R20.2): rendered if the detail segment throws
// during render. Next.js passes the thrown `error` plus a `reset()` function.
// We surface the error to the console for diagnostics (no real logging backend
// exists in this frontend-only build) and never show raw error text to the user,
// then delegate to the shared `ErrorState` with its retry control wired to
// `reset()`. Must be a Client Component (App Router contract for `error.tsx`).
//
// No `any` is used (Requirement 1.8).

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/ErrorState";

export default function LogDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for diagnostics; no raw error text is shown to the user (R20.2).
    console.error("Log detail page error:", error);
  }, [error]);

  return (
    <div className="w-full max-w-6xl">
      <ErrorState
        title="Couldn't open this log"
        message="Something went wrong while loading this log. Please try again."
        reset={reset}
      />
    </div>
  );
}
