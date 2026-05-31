// NSEW Phase 2 Frontend — Library list page (`/library`, task 19.1, Requirement 13)
//
// A Server Component that composes the page chrome (a restrained `PageHeader`)
// and the interactive `BookCatalog` client island. All data access, search,
// tag-filtering, and navigation handling live in the island because the
// in-session store is client state; this file stays a Server Component per the
// App Router default (AGENTS.md "Server Components sebagai default").
//
// Anti AI Slop (R21, R21.4): a left-aligned page header (not a SaaS hero) above
// a single list-forward catalog — NOT a default 3-column card grid. lucide
// icons only; no decorative gradient; no heavy shadow. No `any` (R1.8).

import { PageHeader } from "@/components/shared/PageHeader";
import { BookCatalog } from "./components/BookCatalog";

export default function LibraryPage() {
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="Library"
        description="Browse and search the study catalog by title or tag."
      />
      <BookCatalog />
    </div>
  );
}
