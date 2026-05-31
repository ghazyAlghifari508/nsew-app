"use client";

// NSEW Phase 2 Frontend — Admin Users island (`/admin/users`, task 22.2)
//
// The interactive `"use client"` island for the Admin_Users_Page (Requirement
// 18). `page.tsx` is a Server Component that composes this island; all client
// state (the in-session store reads, the access check, the per-row change-rank
// selections, the suspend confirmation dialog, and the hydration gate) lives
// here because the in-session store is client state.
//
// Behaviour mapped to Requirement 18:
//   • R18.1 — render a TABLE of users (username, role, rank) from `state.users`.
//   • R18.2 — a change-rank control (ShadCN Select) on EVERY user row.
//   • R18.3 — a suspend control on EVERY user row.
//   • R18.4 — activating suspend opens a `ConfirmationDialog` BEFORE applying.
//   • R18.5 — show a Loading_Skeleton during the brief client hydration phase
//             (the route also ships `loading.tsx` for segment-level loading).
//   • R18.6 — while Active_Role is `admin`, show the table + controls and NO
//             access-restricted message.
//   • R18.7 — when Active_Role is not `admin`, show an access-restricted message
//             and NO table or controls.
//   • R18.8 — selecting a new rank dispatches `CHANGE_USER_RANK`; the store
//             update is reflected in the row (the Rank badge and the Select).
//   • R18.9 — confirming suspend dispatches `SUSPEND_USER` (role → `read_only`),
//             reflected in the row's Role badge.
//   • R18.10 / R20.6 — cancelling/dismissing the dialog leaves the role
//             unchanged (no dispatch) and retains the existing row value.
//
// RANK FOR NON-MEMBER-TIER USERS (documented decision):
//   `User.rank` is `MemberRank | null`, and is `null` for admin / teacher /
//   read_only (see `/types`). R18.2 requires a change-rank control on EVERY row,
//   so the control is rendered for every user. For a user whose `rank` is `null`
//   the Select shows a "No rank" placeholder rather than a belt value; the three
//   selectable options are exactly the three `MemberRank` values
//   (senior_member, intermediate_member, member). Selecting one dispatches
//   `CHANGE_USER_RANK` (whose payload is a non-null `MemberRank`), so an admin
//   MAY assign a belt rank to any row per R18.2/R18.8. We deliberately keep the
//   control enabled on every row (the literal reading of "for each user row")
//   rather than hiding it for non-member tiers; the displayed Rank column makes
//   the null/"No rank" state explicit.
//
// Layout (Anti AI Slop, R21): a single list-forward ShadCN Table — NOT a generic
// 3-column card grid. lucide icons only; one consistent badge system; no heavy
// shadow or decorative gradient. No `any` is used (R1.8).

import { useEffect, useMemo, useState } from "react";
import { ShieldAlert, ShieldX, UserCog } from "lucide-react";

import type { MemberRank, Role, User } from "@/types";
import { canAccessAdmin } from "@/lib/permissions";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";
import { formatRoleLabel } from "@/components/shared/nav-links";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";

// --- Change-rank options (R18.2) --------------------------------------------
// Exactly the three MemberRank values, in a fixed, descending-belt order.
const RANK_OPTIONS: readonly { value: MemberRank; label: string }[] = [
  { value: "senior_member", label: "Senior Member" },
  { value: "intermediate_member", label: "Intermediate Member" },
  { value: "member", label: "Member" },
];

/** Human-facing label for a stored rank (or the null "No rank" state, R18.1). */
function rankLabel(rank: MemberRank | null): string {
  if (rank === null) {
    return "No rank";
  }
  const match = RANK_OPTIONS.find((option) => option.value === rank);
  return match ? match.label : rank;
}

/** Badge tone for a role: suspended (read_only) is visually distinct. */
function roleBadgeVariant(role: Role): "secondary" | "destructive" {
  return role === "read_only" ? "destructive" : "secondary";
}

export function AdminUsersTable() {
  const { state, dispatch } = useStore();
  const { activeRole } = useSession();

  // The user currently queued for suspend confirmation (R18.4). `null` means the
  // dialog is closed.
  const [pendingSuspend, setPendingSuspend] = useState<User | null>(null);

  // Hydration gate (R18.5): the store is client-only, so we render a skeleton on
  // the server and the first client paint, then reveal the table after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Users in store order; reflects rank/role changes as they are dispatched
  // (R18.8, R18.9).
  const users = useMemo<User[]>(() => state.users, [state.users]);

  // During the brief hydration phase, mirror the table layout with a skeleton.
  if (!mounted) {
    return <LoadingSkeleton variant="list" rows={6} />;
  }

  // R18.6 / R18.7 — access gate. A null Active_Role (signed out) is treated as
  // non-admin. When not admin, show ONLY the access-restricted message.
  const isAdmin = activeRole !== null && canAccessAdmin(activeRole);
  if (!isAdmin) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Administrator privileges required"
        message="You don't have access to user management. This area is restricted to administrators."
      />
    );
  }

  async function handleRankChange(userId: string, value: string) {
    // The Select only offers MemberRank values, so the cast is safe (R18.8).
    dispatch({ type: "CHANGE_USER_RANK", userId, rank: value as MemberRank });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { updateUserRank } = await import("@/app/actions/users");
        await updateUserRank(userId, value as MemberRank);
      } catch (err) {
        console.error("Failed to persist rank change:", err);
      }
    }
  }

  // R18.9 — confirm sets the user's role to read_only in the store.
  async function handleConfirmSuspend() {
    if (pendingSuspend === null) {
      return;
    }

    // Optimistic update
    dispatch({ type: "SUSPEND_USER", userId: pendingSuspend.id });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { suspendUser } = await import("@/app/actions/users");
        await suspendUser(pendingSuspend.id);
      } catch (err) {
        console.error("Failed to persist user suspension:", err);
      }
    }

    setPendingSuspend(null);
  }

  // R18.10 / R20.6 — cancel/dismiss retains the role (no dispatch).
  function handleCancelSuspend() {
    setPendingSuspend(null);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead className="w-40">Role</TableHead>
              <TableHead className="w-40">Rank</TableHead>
              <TableHead className="w-56">Change rank</TableHead>
              <TableHead className="w-32 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => {
              const isSuspended = user.role === "read_only";
              return (
                <TableRow key={user.id}>
                  {/* R18.1 — username */}
                  <TableCell className="font-medium text-foreground">
                    {user.username}
                  </TableCell>

                  {/* R18.1 — role (reflects SUSPEND_USER → read_only, R18.9) */}
                  <TableCell>
                    <Badge
                      variant={roleBadgeVariant(user.role)}
                      className="font-normal"
                    >
                      {formatRoleLabel(user.role)}
                    </Badge>
                  </TableCell>

                  {/* R18.1 — rank (reflects CHANGE_USER_RANK, R18.8) */}
                  <TableCell className="text-sm text-muted-foreground">
                    {rankLabel(user.rank)}
                  </TableCell>

                  {/* R18.2 — change-rank control on every row */}
                  <TableCell>
                    <Select
                      value={user.rank ?? undefined}
                      onValueChange={(value) =>
                        handleRankChange(user.id, value)
                      }
                    >
                      <SelectTrigger
                        aria-label={`Change rank for ${user.username}`}
                        className="w-full"
                      >
                        <SelectValue placeholder="No rank" />
                      </SelectTrigger>
                      <SelectContent>
                        {RANK_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>

                  {/* R18.3 — suspend control on every row. Disabled once the
                      account is already suspended (read_only), since suspending
                      again is a no-op. */}
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSuspended}
                      onClick={() => setPendingSuspend(user)}
                      aria-label={
                        isSuspended
                          ? `${user.username} is already suspended`
                          : `Suspend ${user.username}`
                      }
                    >
                      {isSuspended ? (
                        <ShieldX className="h-4 w-4" aria-hidden />
                      ) : (
                        <UserCog className="h-4 w-4" aria-hidden />
                      )}
                      {isSuspended ? "Suspended" : "Suspend"}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Suspend confirmation gate (R18.4, R18.9, R18.10 / R20.6). Mounted once;
          opened by queuing a pending user. */}
      <ConfirmationDialog
        open={pendingSuspend !== null}
        onOpenChange={(open) => {
          if (!open) {
            // Routed through here on cancel/dismiss; confirm clears it itself.
            setPendingSuspend(null);
          }
        }}
        title="Suspend this user?"
        description={
          pendingSuspend === null
            ? undefined
            : `${pendingSuspend.username} will be set to read-only and lose the ability to create, edit, or delete content for the rest of this session.`
        }
        confirmLabel="Suspend"
        cancelLabel="Keep active"
        onConfirm={handleConfirmSuspend}
        onCancel={handleCancelSuspend}
      />
    </div>
  );
}
