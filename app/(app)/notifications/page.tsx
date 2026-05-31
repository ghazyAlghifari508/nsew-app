// NSEW Phase 2 Frontend — Notifications page (`/notifications`, task 21.1, Requirement 16)
//
// A Server Component that composes the page chrome (a restrained `PageHeader`)
// and the interactive `NotificationsList` client island. All data access
// (the current user's notifications), the unread indicator, and click-to-read
// live in the island because the in-session store is client state; this file
// stays a Server Component per the App Router default (AGENTS.md "Server
// Components sebagai default").
//
// Anti AI Slop (R21): a left-aligned page header (not a SaaS hero) above a
// single clean, list-forward feed — NOT a 3-column card grid. lucide icons
// only; no emoji; no heavy shadow. No `any` is used (R1.8).

import { PageHeader } from "@/components/shared/PageHeader";
import { NotificationsList } from "./components/NotificationsList";

export default function NotificationsPage() {
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="Notifications"
        description="Reviews, comments, mentions, and announcements addressed to you."
      />
      <NotificationsList />
    </div>
  );
}
