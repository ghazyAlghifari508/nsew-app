// NSEW Phase 2 Frontend — Members directory page (`/members`, task 20.1, Requirement 15)
//
// A Server Component that composes the page chrome (a restrained `PageHeader`)
// and the interactive `MembersDirectory` client island. All data access,
// searching, and state live in the island because the in-session store is
// client state; this file stays a Server Component per the App Router default
// (AGENTS.md "Server Components sebagai default").
//
// Anti AI Slop (R21): a left-aligned page header (not a SaaS hero) above a
// single list-forward member table — no 3-column card grid of colourful
// avatars. lucide icons only.

import { PageHeader } from "@/components/shared/PageHeader";
import { MembersDirectory } from "./components/MembersDirectory";

export default function MembersPage() {
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="Members"
        description="Browse the member directory and search by username."
      />
      <MembersDirectory />
    </div>
  );
}
