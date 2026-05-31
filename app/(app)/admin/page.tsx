// NSEW Phase 2 Frontend — Admin hub segment (`/admin`, task 22.1)
//
// This `page.tsx` is a SERVER COMPONENT (no `"use client"`): it owns the route
// segment shell and composes the role-dependent client island `AdminHubContent`.
// The island is a Client Component because the Active_Role lives in client state
// (`AppStoreProvider` → `useSession`) and the entire hub is gated on it
// (design.md → "Rendering Strategy", "Admin hub", Requirement 17).
//
// The universal route states live alongside this file:
//   • loading.tsx — route-level Loading_Skeleton (R20.1).
//   • error.tsx   — route-level Error_State with retry (R20.2).
//
// No `any` is used (Requirement 1.8).

import type { Metadata } from "next";
import { AdminHubContent } from "./components/AdminHubContent";

export const metadata: Metadata = {
  title: "Admin — NSEW",
};

export default function AdminPage() {
  return <AdminHubContent />;
}
