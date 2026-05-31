// NSEW Phase 2 Frontend — New Log page (`/logs/new`, task 16.1, Requirements 9 & 10)
//
// A SERVER COMPONENT segment: it owns the route shell (a restrained `PageHeader`)
// and composes the interactive `NewLogForm` client island. All form state, role
// gating, validation, store mutation, and navigation live in the island because
// the in-session store / Active_Role are client state (`AppStoreProvider`); this
// file stays a Server Component per the App Router default (AGENTS.md).
//
// The universal route states live alongside this file:
//   • loading.tsx — route-level Loading_Skeleton (R20.1).
//   • error.tsx   — route-level Error_State with retry (R20.2).
//
// Anti AI Slop (R21): a single-column form under a left-aligned page header — no
// SaaS hero, no card grid, lucide icons only. No `any` is used (Requirement 1.8).

import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/PageHeader";
import { NewLogForm } from "./components/NewLogForm";

export const metadata: Metadata = {
  title: "New log — NSEW",
};

export default function NewLogPage() {
  return (
    <div className="w-full max-w-4xl">
      <PageHeader
        title="New log"
        description="Record an experience, insight, piece of knowledge, or question."
      />
      <NewLogForm />
    </div>
  );
}
