"use client";

// NSEW Phase 2 Frontend — Header (task 12.1)
//
// The authenticated top bar (Requirements 2.5, and the placement host for the
// admin-only Role_Preview_Switcher from task 12.2, R4.3). It is a `"use client"`
// component because it composes the interactive `MobileNav`. No `any` is used
// (R1.8).
//
// Layout:
//   • Left  — the MobileNav trigger (visible < 768px only; the desktop Sidebar
//             supplies the brand at `md`+). A compact brand mark shows on mobile.
//   • Right — `rightSlot`: a clearly designated placement area for the
//             RolePreviewSwitcher, implemented in task 12.2. This file does NOT
//             implement the switcher; it only reserves the slot.
//
// Anti AI Slop (AGENTS.md): a flat bordered bar, no heavy shadow, no gradient.

import type { ReactNode } from "react";
import type { Role, User } from "@/types";
import { MobileNav } from "./MobileNav";
import { NavBrand } from "./Sidebar";

export interface HeaderProps {
  user: User;
  activeRole: Role;
  /**
   * Designated placement for the admin-only RolePreviewSwitcher (task 12.2).
   * Rendered at the right of the bar. Left empty here on purpose.
   */
  rightSlot?: ReactNode;
}

export function Header({ user, activeRole, rightSlot }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background px-4">
      <div className="flex items-center gap-2">
        <MobileNav user={user} activeRole={activeRole} />
        {/* Compact brand on mobile only; the desktop rail already shows it. */}
        <div className="md:hidden">
          <NavBrand />
        </div>
      </div>
      {/* RolePreviewSwitcher slot (task 12.2). */}
      <div className="flex items-center gap-2">{rightSlot}</div>
    </header>
  );
}
