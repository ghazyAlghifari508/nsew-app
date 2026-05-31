// NSEW Phase 2 Frontend — Book detail page (`/library/[id]`, task 19.2, Requirement 14)
//
// Server Component segment for the dynamic Book_Detail route. Per AGENTS.md
// (Server Components by default), this segment does no client work: it reads the
// `id` route param from `props.params` and hands it to the `BookDetailClient`
// island, which reads the in-session store and renders the book header, the
// download control, the notes list, the note-management controls, and the
// not-found / loading states.
//
// `loading.tsx` (Loading_Skeleton, R14.9 / R20.1) and `error.tsx` (Error_State,
// R14.8 / R20.2) live alongside this file so the route has the universal states
// required by Requirement 20. The `error.tsx` boundary is also the documented
// fall-back for R14.8: if the not-found Empty_State throws while rendering, the
// segment error boundary catches it.
//
// No `any` is used (Requirement 1.8); `params` is typed explicitly.

import { BookDetailClient } from "./components/BookDetailClient";

interface BookDetailPageProps {
  params: { id: string };
}

export default function BookDetailPage({ params }: BookDetailPageProps) {
  return <BookDetailClient bookId={params.id} />;
}
