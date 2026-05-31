// NSEW Phase 2 Frontend — Graph page (`/graph`, task 17.1, Requirement 11)
//
// A Server Component that composes the page chrome (a restrained `PageHeader`)
// and the interactive `GraphView` client island. All store access, filtering,
// the Recharts visualization, and node-click navigation live in the island
// because the in-session store is client state and Recharts needs the browser;
// this file stays a Server Component per the App Router default (AGENTS.md
// "Server Components sebagai default").
//
// Anti AI Slop (R21): a left-aligned page header (not a SaaS hero) above a
// single, intentional data visualization (a timeline-by-type scatter, not a
// 3-column card grid). lucide icons only.
//
// NOTE: task 17.2 adds the Teacher/Admin review controls (member select, date
// range, export) into `GraphView`'s control bar — no change to this segment is
// expected.

import { PageHeader } from "@/components/shared/PageHeader";
import { GraphView } from "./components/GraphView";

export default function GraphPage() {
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="Log graph"
        description="Explore your logs on a timeline, grouped by type. Select a node to open its log."
      />
      <GraphView />
    </div>
  );
}
