"use client";

// NSEW Phase 2 Frontend — Members directory island (task 20.1, Requirement 15)
//
// The interactive `"use client"` island for the Members_Page. `page.tsx` is a
// Server Component that composes this island; all client state (the in-session
// store, the search term, and the hydration gate) lives here.
//
// Behaviour mapped to Requirement 15:
//   • R15.1 — On load, render ALL members from the store, each entry showing the
//             member's username and rank. Source: `useStore().state.users`.
//   • R15.2 — A search control (ShadCN Input) that filters by username under
//             Substring_Search and accepts up to 100 characters (`maxLength={100}`).
//   • R15.3 — Filtering uses `filterMembersByUsername` (trimmed, case-insensitive
//             `includes`) — REUSED from `/lib/search.ts`, not reimplemented.
//   • R15.4 — An empty / whitespace-only term shows all members (this falls out
//             of `matchesSubstring`, which treats an empty trimmed query as a
//             match-all).
//   • R15.5 / R20.1 — Show a Loading_Skeleton during the brief client hydration
//             phase and NOT the Empty_State; the search control renders alongside
//             the skeleton (R15.5 explicitly permits other UI beside it).
//   • R15.6 / R20.3 — Show a friendly Empty_State when no member matches the
//             active search term (only after hydration completes).
//
// Rank display decision (R15.1): `User.rank` is null for admin / teacher /
// read_only and a MemberRank for member-tier roles. Because the three
// MemberRank values are a subset of Role, `formatRoleLabel(rank ?? role)`
// yields the belt-rank label when a rank exists and the role label otherwise —
// so non-ranked accounts show their role (e.g. "Admin", "Teacher", "Read Only")
// in place of an absent rank. See `memberRankLabel` below.
//
// Layout (Anti AI Slop, R21): a single list-forward ShadCN Table — NOT a
// 3-column card grid of colourful avatars. The avatar fallback is a neutral
// monochrome initials chip (no per-member colours), lucide icons only, one
// consistent two-variant badge system, no heavy shadow or gradient. No `any`
// is used (R1.8).

import { useEffect, useMemo, useState } from "react";
import { Search, Users } from "lucide-react";

import type { User } from "@/types";
import { filterMembersByUsername } from "@/lib/search";
import { useStore } from "@/lib/store/AppStoreProvider";
import { formatRoleLabel, initialsOf } from "@/components/shared/nav-links";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

/** Max accepted length of the username search input (R15.2). */
const SEARCH_MAX_LENGTH = 100;

/**
 * The label shown in the "Rank" column for a member (R15.1).
 *
 * `rank` is a MemberRank for member-tier roles and null for admin / teacher /
 * read_only. Since MemberRank is a subset of Role, falling back to `role` lets
 * `formatRoleLabel` render the role label when no belt rank is set.
 */
function memberRankLabel(user: User): string {
  return formatRoleLabel(user.rank ?? user.role);
}

/**
 * A name to show beside the username. Prefers the display name and falls back
 * to the username so every row has a sensible primary label.
 */
function memberDisplayName(user: User): string {
  return user.display_name ?? user.username;
}

export function MembersDirectory() {
  // ALL members from the store, in store order, before any search (R15.1).
  const { state } = useStore();
  const users = state.users;

  // The raw search term; trimming/case-folding is handled by the pure helper.
  const [query, setQuery] = useState("");

  // Hydration gate (R15.5): the store is client-only, so render a skeleton on
  // the server and the first client paint, then reveal the list after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Username Substring_Search (R15.2–R15.4): REUSE the pure search helper. An
  // empty / whitespace-only query matches everyone, so the default view lists
  // all members.
  const filteredMembers = useMemo<User[]>(
    () => filterMembersByUsername(users, query),
    [users, query],
  );

  // The search control. Rendered both during loading (R15.5 allows other UI
  // alongside the skeleton) and afterwards, so it never disappears mid-session.
  const searchControl = (
    <div className="relative w-full sm:max-w-xs">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        maxLength={SEARCH_MAX_LENGTH}
        placeholder="Search by username"
        aria-label="Search members by username"
        className="pl-9"
      />
    </div>
  );

  // During the brief hydration phase, mirror the list layout with a skeleton.
  // The search control shows alongside it; the Empty_State must NOT (R15.5).
  if (!mounted) {
    return (
      <div className="space-y-4">
        {searchControl}
        <LoadingSkeleton variant="list" rows={6} />
      </div>
    );
  }

  const hasResults = filteredMembers.length > 0;

  return (
    <div className="space-y-4">
      {searchControl}

      {/* A small, factual count — intentional UI, not decorative (R21). */}
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {filteredMembers.length === users.length
          ? `${users.length} ${users.length === 1 ? "member" : "members"}`
          : `${filteredMembers.length} of ${users.length} members`}
      </p>

      {!hasResults ? (
        // No member matches the active search term (R15.6 / R20.3).
        <EmptyState
          icon={Users}
          title="No members found"
          message="No member's username matches your search. Try a different term or clear the search to see everyone."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead className="w-56">Rank</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="text-xs font-medium text-muted-foreground">
                          {initialsOf(memberDisplayName(member))}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {member.username}
                        </span>
                        {member.display_name ? (
                          <span className="block truncate text-xs text-muted-foreground">
                            {member.display_name}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={member.rank !== null ? "secondary" : "outline"}
                      className="font-normal"
                    >
                      {memberRankLabel(member)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
