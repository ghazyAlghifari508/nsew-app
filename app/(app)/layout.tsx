// NSEW Phase 2 Frontend — Authenticated route group layout (task 12.1)
//
// This layout wraps every authenticated page (the `(app)` route group) with the
// navigation chrome — Sidebar + Header + mobile Sheet — around `{children}`
// (Requirements 2.1–2.6, 2.9–2.12).
//
// It is kept intentionally minimal and stays a Server Component: the actual
// chrome and the signed-out redirect live in `AppShell`, a `"use client"`
// island, because the mock session is client state (`AppStoreProvider`) and the
// redirect is a client-side effect. `/login` lives OUTSIDE this group, so no
// navigation renders while signed out (R2.9).

import type { ReactNode } from "react";
import { AppShell } from "@/components/shared/AppShell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
