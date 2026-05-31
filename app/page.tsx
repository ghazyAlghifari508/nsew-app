// NSEW Phase 2 Frontend — Root index (`/`, task 24.1)
//
// The application has two real entry points: `/login` (signed out) and the
// `(app)` route group (signed in). This root index is a thin Server Component
// that performs a permanent client-side route to `/dashboard` via the App
// Router `redirect` helper (Requirement 1.10 — `next/navigation`, no raw <a>).
//
// WHY redirect to `/dashboard` (not `/login`):
//   The mock session lives in client state (`AppStoreProvider`), so the server
//   cannot know here whether a user is signed in. Routing to `/dashboard` lets
//   the existing client guard in `AppShell` decide:
//     • signed in  → the dashboard renders (correct landing page).
//     • signed out → `AppShell` replaces the route with `/login` (R2.1, R2.9).
//   Routing straight to `/login` would instead strand an already-signed-in
//   in-session user on the login screen. Deferring to `AppShell` keeps a single
//   source of truth for the signed-in/out decision.
//
// `redirect()` throws the framework's redirect signal during render, so this
// component never returns markup; that is the documented App Router pattern and
// compiles cleanly with no external assets. No `any` is used (Requirement 1.8).

import { redirect } from "next/navigation";

export default function Home(): never {
  redirect("/dashboard");
}
