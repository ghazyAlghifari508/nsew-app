"use client";

// NSEW Phase 2 Frontend — Sidebar (task 12.1)
//
// The persistent left navigation for authenticated pages (Requirements 2.1,
// 2.2, 2.3, 2.4, 2.11, 2.12). It is a `"use client"` component because it reads
// the session (`useSession`) and the current route (`usePathname`). No `any` is
// used (Requirement 1.8).
//
// Responsibilities:
//   • Show the signed-in user's name + role/rank (R2.2).
//   • Render the nav links from the single `navLinks` source of truth (R2.3),
//     gating the Admin link on `canAccessAdmin(activeRole)` (R2.4, R2.11).
//   • Apply a distinct active-state style to the current link via
//     `isNavLinkActive(pathname, href)` (R2.12).
//   • Use `next/link` for all internal navigation (R2.6).
//
// Responsive: this rail is hidden below 768px (`md:`), where `MobileNav`'s Sheet
// takes over (R2.5); it is shown from `md` upward.
//
// Anti AI Slop (AGENTS.md): a single consistent lucide icon per link, restrained
// neutral surface, brand indigo only for the active item — no rainbow round
// icons, no emoji, no heavy shadow.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut } from "lucide-react";
import type { Role, User } from "@/types";
import { canAccessAdmin } from "@/lib/permissions";
import { isNavLinkActive, greetingName } from "@/lib/derivations";
import { useAuth } from "@/lib/supabase/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { navLinks, formatRoleLabel, initialsOf } from "./nav-links";

/**
 * Shared link list used by both the Sidebar and the MobileNav so the rendered
 * set and active-state styling are identical (R2.10, R2.12). The Admin link is
 * filtered out unless `canAccessAdmin(activeRole)` (R2.4, R2.11).
 *
 * `onNavigate` lets the MobileNav close its Sheet when a link is tapped.
 */
export function NavLinkList({
  activeRole,
  pathname,
  onNavigate,
}: {
  activeRole: Role;
  pathname: string;
  onNavigate?: () => void;
}) {
  const visibleLinks = navLinks.filter(
    (link) => !link.adminOnly || canAccessAdmin(activeRole),
  );

  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {visibleLinks.map((link) => {
        const active = isNavLinkActive(pathname, link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            data-active={active ? "true" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The identity block: app mark, the signed-in user's name, and their role/rank
 * (R2.2). Reused at the top of both the desktop rail and the mobile Sheet.
 */
export function NavIdentity({ user }: { user: User }) {
  const name = greetingName(user);
  return (
    <div className="flex items-center gap-3 px-1 py-2">
      <Avatar className="h-9 w-9">
        <AvatarFallback className="text-xs font-medium">
          {initialsOf(name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-sidebar-foreground">
          {name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {formatRoleLabel(user.role)}
        </p>
      </div>
    </div>
  );
}

/** The app brand mark — a single lucide icon plus a text wordmark (no emoji). */
export function NavBrand() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-2 px-1 py-1 text-sidebar-foreground"
    >
      <GraduationCap className="h-5 w-5 text-sidebar-primary" aria-hidden />
      <span className="text-sm font-semibold tracking-tight">NSEW</span>
    </Link>
  );
}

/**
 * The persistent desktop sidebar. Rendered only when a user is signed in (its
 * parent layout guards the signed-out case, R2.1, R2.9). Hidden below 768px in
 * favour of the MobileNav Sheet (R2.5).
 */
export function Sidebar({ user, activeRole }: { user: User; activeRole: Role }) {
  const pathname = usePathname();
  const { signOut } = useAuth();

  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-4 border-r bg-sidebar p-4 md:flex">
      <NavBrand />
      <NavIdentity user={user} />
      <div className="flex-1 border-t pt-3">
        <NavLinkList activeRole={activeRole} pathname={pathname} />
      </div>
      <div className="border-t pt-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
          onClick={() => signOut()}
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
