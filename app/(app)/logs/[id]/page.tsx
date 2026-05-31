// NSEW Phase 2 Frontend — Log detail page (`/logs/[id]`, task 15.2, Requirement 8)
//
// Server Component segment for the dynamic Log_Detail route. Per AGENTS.md
// (Server Components by default), this segment does no client work: it reads the
// `id` route param from `props.params` and hands it to the `LogDetailClient`
// island, which reads the in-session store and renders content, the comment
// thread, the comment input, and the not-found / loading states.
//
// `loading.tsx` (Loading_Skeleton) and `error.tsx` (Error_State) live alongside
// this file so the route has the universal states required by Requirement 20.
//
// No `any` is used (Requirement 1.8); `params` is typed explicitly.

import { LogDetailClient } from "./components/LogDetailClient";

interface LogDetailPageProps {
  params: { id: string };
}

export default function LogDetailPage({ params }: LogDetailPageProps) {
  return <LogDetailClient logId={params.id} />;
}
