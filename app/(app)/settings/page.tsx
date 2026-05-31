// NSEW Phase 2 Frontend — Settings segment (`/settings`, task 23.1)
//
// This `page.tsx` is a SERVER COMPONENT (no `"use client"`): it owns the route
// segment shell and composes the data-driven client island `SettingsContent`.
// The island must be a Client Component because the email opt-out preference
// lives in the in-session store (`AppStoreProvider`), the toggle dispatches a
// store action, and it shows a confirmation toast (design.md → "Settings",
// Requirement 19).
//
// The universal route states live alongside this file:
//   • loading.tsx — route-level Loading_Skeleton (R19.6, R20.1).
//   • error.tsx   — route-level Error_State with retry (R20.2).
//
// No `any` is used (Requirement 1.8).

import type { Metadata } from "next";
import { SettingsContent } from "./components/SettingsContent";

export const metadata: Metadata = {
  title: "Settings — NSEW",
};

export default function SettingsPage() {
  return <SettingsContent />;
}
