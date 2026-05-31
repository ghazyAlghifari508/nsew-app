"use client";

// NSEW Phase 2 — AppShell
//
// The client chrome for the authenticated `(app)` route group. Now uses
// Supabase auth state (via useAuth) alongside the store session.

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/store/AppStoreProvider";
import { useAuth } from "@/lib/supabase/auth-provider";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { RolePreviewSwitcher } from "./RolePreviewSwitcher";
import { PreviewBanner } from "./PreviewBanner";
import { LoadingSkeleton } from "./LoadingSkeleton";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { currentUser, activeRole } = useSession();
  const { isLoading } = useAuth();

  // Redirect to login when auth is resolved and no user is signed in.
  useEffect(() => {
    if (!isLoading && currentUser === null) {
      router.replace("/login");
    }
  }, [currentUser, isLoading, router]);

  // Show a loading state while checking auth session
  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <LoadingSkeleton variant="cards" rows={2} />
      </div>
    );
  }

  // Render no chrome while signed out
  if (currentUser === null || activeRole === null) {
    return null;
  }

  return (
    <div className="flex min-h-svh">
      <Sidebar user={currentUser} activeRole={activeRole} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          user={currentUser}
          activeRole={activeRole}
          rightSlot={<RolePreviewSwitcher />}
        />
        <PreviewBanner />
        <main className="min-w-0 flex-1 px-4 py-4 sm:px-8 sm:py-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
