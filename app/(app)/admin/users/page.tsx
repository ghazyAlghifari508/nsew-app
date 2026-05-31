// NSEW Phase 2 Frontend — Admin Users page (`/admin/users`, task 22.2, Requirement 18)
//
// A Server Component that composes the restrained page chrome (`PageHeader`)
// and the interactive `AdminUsersTable` client island. All data access, the
// access check, the per-row change-rank / suspend controls, the confirmation
// dialog, and the loading gate live in the island because the in-session store
// is client state; this file stays a Server Component per the App Router
// default (AGENTS.md "Server Components sebagai default").
//
// Scope note: this file belongs to the `/admin/users` segment only. The Admin
// hub (`/admin/page.tsx`) is a separate task (22.1) and is NOT created here.
//
// Anti AI Slop (R21): a left-aligned page header (not a SaaS hero) above a
// single list-forward data table — no 3-column card grid. lucide icons only.

import { PageHeader } from "@/components/shared/PageHeader";
import { AdminUsersTable } from "./components/AdminUsersTable";

export default function AdminUsersPage() {
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="User management"
        description="Review members, adjust ranks, and suspend accounts."
      />
      <AdminUsersTable />
    </div>
  );
}
