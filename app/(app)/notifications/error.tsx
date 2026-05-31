"use client";

// NSEW Phase 2 Frontend — Notifications error boundary (`/notifications`, task 21.1)
//
// Route-segment error boundary (Requirements 16.7, 20.2): if the
// Notifications_Page fails to render or its data retrieval throws, Next.js
// renders this Client Component with the thrown `error` and a `reset()`
// function. It delegates to the shared `ErrorState`, wiring its retry control
// to `reset()` so the user can re-attempt the failed render. The route error
// boundary swaps in for the failed subtree, so the previously committed
// notification data is left untouched in the store and reappears on a
// successful retry (R16.7). Must be a Client Component (App Router contract for
// `error.tsx`). No `any` (R1.8).

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/ErrorState";

export default function NotificationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for diagnostics; no raw error text is shown to the user (R20.2).
    console.error("Notifications page error:", error);
  }, [error]);

  return (
    <div className="w-full max-w-6xl py-6">
      <ErrorState
        title="We couldn't load your notifications"
        message="Something went wrong while loading your notifications. Please try again."
        reset={reset}
      />
    </div>
  );
}

