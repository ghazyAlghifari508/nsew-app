// NSEW Phase 2 Frontend — Navigation link descriptors (task 12.1)
//
// The SINGLE source of truth for the authenticated navigation. Both the desktop
// `Sidebar` and the `MobileNav` Sheet render from this one array so their links
// can never drift out of sync (Requirements 2.3, 2.5, 2.10). No `any` is used
// (Requirement 1.8).
//
// Anti AI Slop (AGENTS.md): every link gets exactly one lucide-react icon in a
// single, consistent treatment — no colorful round per-item icons, no emoji.

import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ScrollText,
  Network,
  Library,
  Users,
  Bell,
  Settings,
  Shield,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavLink {
  /** Internal route href (used with `next/link`, Requirement 2.6). */
  href: string;
  /** Human-facing label. */
  label: string;
  /** A single lucide-react icon component for this link. */
  icon: LucideIcon;
  /**
   * When true, the link is only shown while `canAccessAdmin(activeRole)` is
   * true (Requirements 2.4, 2.11). The Admin link is the only admin-only entry.
   */
  adminOnly?: boolean;
}

/**
 * The authenticated navigation links, in display order. Dashboard, Logs, Graph,
 * Library, Members, Notifications, and Settings are always present (R2.3); Admin
 * is gated on the Active_Role (R2.4, R2.11).
 */
export const navLinks: readonly NavLink[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/logs", label: "Logs", icon: ScrollText },
  { href: "/graph", label: "Graph", icon: Network },
  { href: "/library", label: "Library", icon: Library },
  { href: "/members", label: "Members", icon: Users },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: Shield, adminOnly: true },
];

/** Human-facing labels for each role/rank shown in the nav identity block (R2.2). */
const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  teacher: "Teacher",
  senior_member: "Senior Member",
  intermediate_member: "Intermediate Member",
  member: "Member",
  read_only: "Read Only",
};

/** Format a role into its human-facing role/rank label (R2.2). */
export function formatRoleLabel(role: Role): string {
  return ROLE_LABELS[role];
}

/**
 * Derive up-to-two-letter initials from a display name for the avatar fallback.
 * Total: returns "?" for an empty/whitespace-only name.
 */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter((p) => p.length > 0);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
