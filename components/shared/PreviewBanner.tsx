"use client";

// NSEW Phase 2 Frontend — PreviewBanner (task 12.2)
//
// A persistent indicator shown while an admin is previewing the app as another
// role (Requirement 4.9). It names the role currently being previewed and
// offers a quick "Exit preview" affordance (R4.10) so the admin can leave the
// preview from anywhere, not only from the RolePreviewSwitcher.
//
// Visibility: renders only while `isPreviewing` is true (i.e. a preview role is
// set and differs from the signed-in role — see `useSession`). Returns `null`
// otherwise, so non-previewing sessions (including non-admins) see nothing.
//
// Anti AI Slop (AGENTS.md): a restrained strip using the neutral `secondary`
// palette (NOT a loud multi-hue gradient), a single lucide icon, no emoji, no
// heavy shadow. No `any` is used (R1.8).

import { Eye } from "lucide-react";
import { formatRoleLabel } from "./nav-links";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";
import { Button } from "@/components/ui/button";

/**
 * Persistent "previewing as <role>" banner. Identifies the previewed role
 * (`activeRole`, which differs from the signed-in role while previewing) and
 * dispatches `CLEAR_PREVIEW_ROLE` to exit (R4.9, R4.10).
 */
export function PreviewBanner() {
  const { activeRole, isPreviewing } = useSession();
  const { dispatch } = useStore();

  // Persistent indicator only while previewing (R4.9). `activeRole` is non-null
  // whenever `isPreviewing` is true, but we guard it to satisfy the types.
  if (!isPreviewing || activeRole === null) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 border-b border-border bg-secondary px-4 py-2 text-secondary-foreground"
      data-testid="preview-banner"
    >
      <p className="flex min-w-0 items-center gap-2 text-sm">
        <Eye className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="min-w-0 truncate">
          Previewing as{" "}
          <span className="font-semibold">{formatRoleLabel(activeRole)}</span>
        </span>
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => dispatch({ type: "CLEAR_PREVIEW_ROLE" })}
      >
        Exit preview
      </Button>
    </div>
  );
}
