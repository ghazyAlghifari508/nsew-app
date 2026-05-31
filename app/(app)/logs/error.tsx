"use client";

// NSEW Phase 2 Frontend — Logs list error boundary (`/logs`, task 15.1)
//
// Route-segment error boundary (Requirement 20.2): if the Logs_List_Page fails
// to render, Next.js renders this Client Component with the thrown `error` and a
// `reset()` function. It delegates to the shared `ErrorState`, wiring its retry
// control to `reset()` so the user can re-attempt the failed render. Must be a
// Client Component (App Router contract for `error.tsx`). No `any` (R1.8).

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/ErrorState";

export default function LogsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for diagnostics; no raw error text is shown to the user (R20.2).
    console.error("Logs list page error:", error);
  }, [error]);

  return (
    <div className="w-full max-w-6xl py-6">
      <ErrorState
        title="We couldn't load your logs"
        message="Something went wrong while loading this page. Please try again."
        reset={reset}
      />
    </div>
  );
}

