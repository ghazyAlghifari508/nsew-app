"use client";

// NSEW Phase 2 Frontend — MobileNav (task 12.1)
//
// The small-viewport navigation: a ShadCN Sheet that is collapsed by default
// below 768px and exposes the SAME links as the desktop Sidebar (Requirements
// 2.5, 2.10). The trigger lives in the Header. No `any` is used (R1.8).
//
// The trigger and Sheet are hidden from `md` upward (`md:hidden`) because the
// persistent Sidebar takes over at that width (R2.5). Tapping a link closes the
// Sheet (controlled `open` state) so navigation feels native (AGENTS.md).

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { Role, User } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavBrand, NavIdentity, NavLinkList } from "./Sidebar";

/**
 * Mobile navigation trigger + Sheet. Collapsed by default (`open` starts false,
 * R2.5); opening it reveals the identity block and the same link list the
 * Sidebar renders (R2.10). Hidden at `md` and up.
 */
export function MobileNav({ user, activeRole }: { user: User; activeRole: Role }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-4">
        <SheetHeader className="space-y-3 text-left">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <NavBrand />
          <NavIdentity user={user} />
        </SheetHeader>
        <div className="mt-3 border-t pt-3">
          <NavLinkList
            activeRole={activeRole}
            pathname={pathname}
            onNavigate={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
