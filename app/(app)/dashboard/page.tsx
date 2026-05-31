// NSEW Phase 2 Frontend — Dashboard segment (`/dashboard`, task 14.1)
//
// This `page.tsx` is a SERVER COMPONENT (no `"use client"`): it owns the route
// segment shell and simply composes the data-driven, role-dependent client
// island `DashboardContent`. The island is a Client Component because the
// in-session store and the Active_Role live in client state
// (`AppStoreProvider`), and the announcement pin/take-down controls dispatch
// store actions (design.md → "Rendering Strategy", "Dashboard").
//
// The universal route states live alongside this file:
//   • loading.tsx — route-level Loading_Skeleton (R20.1).
//   • error.tsx   — route-level Error_State with retry (R20.2).
//
// No `any` is used (Requirement 1.8).

import type { Metadata } from "next";
import { DashboardContent } from "./components/DashboardContent";

export const metadata: Metadata = {
  title: "Dashboard — NSEW",
};

export default function DashboardPage() {
  return <DashboardContent />;
}
