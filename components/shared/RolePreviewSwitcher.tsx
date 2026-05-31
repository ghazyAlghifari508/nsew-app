"use client";

// NSEW Phase 2 Frontend — RolePreviewSwitcher (task 12.2)
//
// The Admin-only "Preview as role" control (PRD 4.4). It lets a signed-in admin
// set the Active_Role to any of the six roles for QA/verification, and exit the
// preview back to their own role (Requirements 4.3, 4.4, 4.5, 4.8, 4.10).
//
// Gating (R4.3, R4.8): rendering is gated on the SIGNED-IN role via
// `canShowRolePreview(signedInRole)`, NOT the Active_Role. This is deliberate —
// while previewing as, say, `member`, the Active_Role is `member` (which is not
// an admin), but the switcher must remain visible so the admin can always exit
// the preview. Gating on the signed-in role guarantees that.
//
// Value display (documented decision): the Select's value is bound to
// `activeRole`. While previewing, that is the previewed role; while not
// previewing it equals the admin's own signed-in role. So the trigger always
// shows "the role I am currently viewing as", and there is no separate
// placeholder state to reason about.
//
// Re-render timing (R4.5): selecting a role dispatches `SET_PREVIEW_ROLE`, which
// updates the `AppStoreProvider` reducer state. Because Active_Role is React
// context state, every role-dependent component re-renders on the same tick —
// effectively immediate, well within the 1s budget.
//
// Anti AI Slop (AGENTS.md): one lucide icon, ShadCN Select only, no emoji, no
// decorative gradient or heavy shadow. No `any` is used (R1.8).

import { Eye } from "lucide-react";
import type { Role } from "@/types";
import { canShowRolePreview } from "@/lib/permissions";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatRoleLabel } from "./nav-links";

/**
 * The six preview options offered by the switcher, in a stable display order
 * (most privileged first). This is exactly the six defined roles (R4.4).
 */
const PREVIEW_ROLES: readonly Role[] = [
  "admin",
  "teacher",
  "senior_member",
  "intermediate_member",
  "member",
  "read_only",
];

/**
 * Sentinel value for the "Exit preview" action item. It is intentionally not a
 * valid `Role`, so it can never collide with a role option and is easy to
 * distinguish in the change handler.
 */
const EXIT_PREVIEW_VALUE = "__exit_preview__";

/** Narrow an arbitrary Select value to one of the six roles without using `any`. */
function isRole(value: string): value is Role {
  return (PREVIEW_ROLES as readonly string[]).includes(value);
}

/**
 * Admin-only Role_Preview_Switcher. Renders `null` for every non-admin signed-in
 * session (R4.8); otherwise a ShadCN Select of the six roles plus an "Exit
 * preview" action.
 */
export function RolePreviewSwitcher() {
  const { signedInRole, activeRole, isPreviewing } = useSession();
  const { dispatch } = useStore();

  // Gate on the SIGNED-IN role so the switcher stays visible during a preview
  // and the admin can always exit (R4.3, R4.8). Non-admins get nothing.
  if (signedInRole === null || !canShowRolePreview(signedInRole) || activeRole === null) {
    return null;
  }

  function handleValueChange(value: string) {
    if (value === EXIT_PREVIEW_VALUE) {
      dispatch({ type: "CLEAR_PREVIEW_ROLE" }); // reset Active_Role to signed-in role (R4.10)
      return;
    }
    if (isRole(value)) {
      dispatch({ type: "SET_PREVIEW_ROLE", role: value }); // set Active_Role (R4.5)
    }
  }

  return (
    <Select value={activeRole} onValueChange={handleValueChange}>
      <SelectTrigger className="w-[210px]" aria-label="Preview as role">
        <span className="flex min-w-0 items-center gap-2">
          <Eye className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <SelectValue placeholder="Preview as…" />
        </span>
      </SelectTrigger>
      <SelectContent>
        {PREVIEW_ROLES.map((role) => (
          <SelectItem key={role} value={role}>
            {formatRoleLabel(role)}
          </SelectItem>
        ))}
        <SelectSeparator />
        {/* "Exit preview" is an action, not a role option (keeps R4.4 to exactly
            six role options). It is disabled while not previewing, because there
            is no active preview to exit. */}
        <SelectItem value={EXIT_PREVIEW_VALUE} disabled={!isPreviewing}>
          Exit preview
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
