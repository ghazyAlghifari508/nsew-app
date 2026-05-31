"use client";

// NSEW Phase 2 Frontend — Admin hub content island (`/admin`, task 22.1)
//
// The role-dependent client island composed by the Admin hub Server Component.
// It is a Client Component because it reads the Active_Role from the in-session
// store (`useSession`) and gates the entire hub on it (design.md → "Rendering
// Strategy", "Admin hub"). It performs NO store mutations — it only renders the
// four navigation sub-menus (or a guard message).
//
// Requirement 17 coverage (PRD 4.14):
//   • R17.1 — when `activeRole === "admin"` (via `canAccessAdmin`), render
//             EXACTLY four sub-menus: User Management, Announcement Management,
//             Content Moderation, Activity Monitor.
//   • R17.2 — selecting User Management navigates to `/admin/users`. It is a
//             `next/link`, so client-side navigation completes well within 2s.
//   • R17.3 — selecting Announcement Management / Content Moderation / Activity
//             Monitor navigates to its sub-area "within 2 seconds". These three
//             sub-areas are not part of this task's file scope (task 22.1 builds
//             ONLY the hub; `/admin/users` is task 22.2; the other three views
//             are not yet in the spec's page list). To honour R17.1 (the four
//             sub-menus MUST always render) WITHOUT linking to routes that would
//             404, these three are rendered as present-but-"Coming soon"
//             sub-menus: they are real, visible sub-menus (satisfying the
//             all-or-nothing integrity check) but are intentionally
//             non-navigating placeholders. See `SUB_MENUS` below.
//   • R17.4 — non-admin (`activeRole !== "admin"`) → an "administrator
//             privileges required" message and NONE of the four sub-menus.
//   • R17.5 — ALL-OR-NOTHING: the four sub-menus are defined as a fixed list;
//             if that list does not contain exactly the four expected entries,
//             render a "hub unavailable" message and NO partial set. See
//             `isHubComplete` below.
//
// Anti AI Slop (AGENTS.md): a restrained, intentional hub. A simple set of four
// cards/links is acceptable here because this IS a genuine hub/menu — but it is
// kept deliberate: one lucide icon per item (no emoji), flat/medium elevation
// (no shadow-xl/2xl), no decorative gradient, no oversized hero. It reads as an
// internal admin menu, not a flashy SaaS dashboard.
//
// No `any` is used (Requirement 1.8).

import Link from "next/link";
import {
  ShieldAlert,
  ShieldX,
  Users,
  Megaphone,
  ShieldCheck,
  Activity,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";

import { canAccessAdmin } from "@/lib/permissions";
import { useSession } from "@/lib/store/AppStoreProvider";

import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

/**
 * The four sub-menu keys the hub MUST present (R17.1). This is the canonical,
 * order-independent set used by the all-or-nothing integrity check (R17.5).
 */
const EXPECTED_SUB_MENU_KEYS = [
  "user_management",
  "announcement_management",
  "content_moderation",
  "activity_monitor",
] as const;

type SubMenuKey = (typeof EXPECTED_SUB_MENU_KEYS)[number];

interface SubMenu {
  /** Stable discriminant used by the integrity check. */
  key: SubMenuKey;
  /** Human-facing label. */
  label: string;
  /** One-line description of the sub-area. */
  description: string;
  /** A single lucide-react icon for the sub-menu (no emoji). */
  icon: LucideIcon;
  /**
   * Navigation target. `null` marks a present-but-not-yet-wired sub-area
   * (rendered as a "Coming soon" placeholder — see R17.3 note in the file
   * header). Only User Management has a real target in this build.
   */
  href: string | null;
}

/**
 * The FIXED list of the four admin sub-menus (R17.1). Defining them as one
 * static descriptor list is what makes the all-or-nothing guard (R17.5)
 * possible: the hub renders these four and only these four, or it renders none.
 *
 * Only User Management links to a real route (`/admin/users`, R17.2, task 22.2).
 * The other three carry `href: null` and render as "Coming soon" sub-menus so
 * the hub always shows the complete set of four without navigating to routes
 * that do not yet exist (R17.3 note).
 */
const SUB_MENUS: readonly SubMenu[] = [
  {
    key: "user_management",
    label: "User Management",
    description: "Manage members, change ranks, and suspend accounts.",
    icon: Users,
    href: "/admin/users",
  },
  {
    key: "announcement_management",
    label: "Announcement Management",
    description: "Create, pin, and take down announcements.",
    icon: Megaphone,
    href: null,
  },
  {
    key: "content_moderation",
    label: "Content Moderation",
    description: "Review reported logs, comments, and notes.",
    icon: ShieldCheck,
    href: null,
  },
  {
    key: "activity_monitor",
    label: "Activity Monitor",
    description: "Track member activity and engagement trends.",
    icon: Activity,
    href: null,
  },
];

/**
 * ALL-OR-NOTHING integrity check (R17.5): returns true only when `subMenus`
 * contains exactly the four expected entries — no missing keys, no duplicates,
 * and no extras. If it returns false, the hub renders a "hub unavailable"
 * message and NO partial set of sub-menus.
 */
function isHubComplete(subMenus: readonly SubMenu[]): boolean {
  if (subMenus.length !== EXPECTED_SUB_MENU_KEYS.length) {
    return false;
  }
  const present = new Set<SubMenuKey>(subMenus.map((m) => m.key));
  return EXPECTED_SUB_MENU_KEYS.every((key) => present.has(key));
}

/** A single sub-menu card. Navigating items use `next/link`; placeholders do not. */
function SubMenuCard({ subMenu }: { subMenu: SubMenu }) {
  const { icon: Icon, label, description, href } = subMenu;

  const body = (
    <CardContent className="flex items-start gap-4 p-5">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
        aria-hidden
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">{label}</h2>
          {href === null ? (
            <Badge variant="secondary">Coming soon</Badge>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {href !== null ? (
        <ChevronRight
          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      ) : null}
    </CardContent>
  );

  // R17.2 — User Management (and any future wired sub-area) navigates via
  // next/link, so the transition completes well within 2 seconds.
  if (href !== null) {
    return (
      <Card className="shadow-sm transition-colors hover:bg-accent">
        <Link
          href={href}
          className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`${label}: ${description}`}
        >
          {body}
        </Link>
      </Card>
    );
  }

  // R17.3 placeholder — a present, visible sub-menu that does not yet navigate.
  return (
    <Card
      className="shadow-sm opacity-80"
      aria-disabled
      data-testid="submenu-placeholder"
    >
      {body}
    </Card>
  );
}

export function AdminHubContent() {
  const { activeRole } = useSession();

  // The (app) layout guards the signed-out case; render nothing here.
  if (activeRole === null) {
    return null;
  }

  // R17.4 — non-admin: "administrator privileges required" and NO sub-menus.
  if (!canAccessAdmin(activeRole)) {
    return (
      <div className="w-full max-w-6xl">
        <PageHeader title="Admin" />
        <EmptyState
          title="Administrator privileges required"
          message="You need administrator privileges to access the admin hub."
          icon={ShieldAlert}
        />
      </div>
    );
  }

  // R17.5 — ALL-OR-NOTHING: if the fixed list is not exactly the four expected
  // sub-menus, show "hub unavailable" and render NONE of them.
  if (!isHubComplete(SUB_MENUS)) {
    return (
      <div className="w-full max-w-6xl">
        <PageHeader title="Admin" />
        <EmptyState
          title="Admin hub unavailable"
          message="The admin hub is temporarily unavailable because one or more sub-areas could not be loaded. Please try again later."
          icon={ShieldX}
        />
      </div>
    );
  }

  // R17.1 — admin sees EXACTLY the four sub-menus.
  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title="Admin"
        description="Administration hub for managing users, announcements, moderation, and activity."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {SUB_MENUS.map((subMenu) => (
          <SubMenuCard key={subMenu.key} subMenu={subMenu} />
        ))}
      </div>
    </div>
  );
}
