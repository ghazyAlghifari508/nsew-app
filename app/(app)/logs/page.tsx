// NSEW Phase 2 Frontend — Logs list page (`/logs`, task 15.1, Requirement 7)
//
// A Server Component that composes the page chrome (a restrained `PageHeader`
// with a "New log" action) and the interactive `LogsList` client island. All
// data access, filtering, and navigation handling live in the island because
// the in-session store is client state; this file stays a Server Component per
// the App Router default (AGENTS.md "Server Components sebagai default").
//
// Anti AI Slop (R21): a left-aligned page header (not a SaaS hero) above a
// single list-forward table — no 3-column card grid. lucide icons only.

import Link from "next/link";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { LogsList } from "./components/LogsList";

export default function LogsPage() {
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="My logs"
        description="Browse and filter the logs you've recorded."
        actions={
          <Button asChild size="sm">
            <Link href="/logs/new">
              <Plus className="h-4 w-4" aria-hidden />
              New log
            </Link>
          </Button>
        }
      />
      <LogsList />
    </div>
  );
}
