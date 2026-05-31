"use client";

// NSEW Phase 2 Frontend — RoleGuard (task 10.1)
//
// Conditionally renders content based on the Active_Role (Requirements 4.6, 4.7,
// 5.1). The decision is delegated to the pure predicate `isRolePermitted` in
// `/lib/permissions.ts` so the rule is unit/property-tested independently of
// React. No `any` is used (Requirement 1.8).
//
// Modes:
//   • "hide" (default) — render `children` when permitted, otherwise render
//     `fallback` (default: null). (R4.6, R4.7)
//   • "disable"        — when NOT permitted, render `children` but wrap them so
//     they are visually present yet non-interactive: pointer events removed,
//     reduced opacity, `aria-disabled`, and the `inert` attribute (set via a
//     callback ref because `inert` is not yet typed in React 18 JSX). This
//     supports leaving controls visible-but-inert for Read-Only accounts (R5.1).
//
// NOTE (Security): role gating here is UI simulation only, not a security
// boundary (see requirements Security Note).

import { useCallback, type ReactNode } from "react";
import type { Role } from "@/types";
import { isRolePermitted } from "@/lib/permissions";
import { useSession } from "@/lib/store/AppStoreProvider";
import { cn } from "@/lib/utils";

export interface RoleGuardProps {
  /** The set of roles permitted to interact with / see the guarded content. */
  allowedRoles: readonly Role[];
  /** The content to gate. */
  children: ReactNode;
  /** Rendered in "hide" mode when not permitted. Defaults to null. */
  fallback?: ReactNode;
  /**
   * "hide" (default) removes the content entirely when not permitted.
   * "disable" keeps the content visible but non-interactive when not permitted.
   */
  mode?: "hide" | "disable";
}

/**
 * Callback ref that mirrors a boolean into the DOM `inert` attribute. `inert`
 * is intentionally set via attribute (not a JSX prop) because it is not part of
 * the React 18 `@types/react` JSX attribute surface; this keeps the component
 * free of `any` casts while still making the subtree fully non-interactive.
 */
function useInertRef(inert: boolean) {
  return useCallback(
    (node: HTMLDivElement | null) => {
      if (node === null) return;
      if (inert) {
        node.setAttribute("inert", "");
      } else {
        node.removeAttribute("inert");
      }
    },
    [inert],
  );
}

export function RoleGuard({
  allowedRoles,
  children,
  fallback = null,
  mode = "hide",
}: RoleGuardProps) {
  const { activeRole } = useSession();

  // A null Active_Role (signed out) is never permitted.
  const permitted = activeRole !== null && isRolePermitted(activeRole, allowedRoles);

  const inertRef = useInertRef(mode === "disable" && !permitted);

  if (permitted) {
    return <>{children}</>;
  }

  if (mode === "disable") {
    // Visible but non-interactive: pointer-events removed, reduced opacity, and
    // marked inert + aria-disabled for assistive tech (R5.1).
    return (
      <div
        ref={inertRef}
        aria-disabled
        className={cn("pointer-events-none select-none opacity-60")}
      >
        {children}
      </div>
    );
  }

  // "hide" mode: render the fallback (default null).
  return <>{fallback}</>;
}
