"use client";

// NSEW Phase 2 Frontend — Settings content island (`/settings`, task 23.1)
//
// The data-driven client island composed by the Settings Server Component. It
// is a Client Component because it reads the in-session store / session
// (`useStore`, `useSession`), dispatches a store mutation when the toggle
// changes, and shows a confirmation toast — all of which require client state
// and browser APIs (design.md → "Settings", Requirement 19).
//
// Requirement 19 coverage (PRD 4.8):
//   • R19.1 — on load, display the current external email notification
//             preference sourced from the store as one of two discrete states:
//             "Subscribed" or "Opted out".
//   • R19.2 — while the preference has loaded, provide an opt-out toggle that
//             reflects the current state. The ENABLED position (`checked`)
//             indicates the user receives external email notifications; the
//             OPTED-OUT position (`unchecked`) indicates they do not. So
//             `checked === !optOut`.
//   • R19.3 — changing the toggle dispatches
//             `{ type: "SET_EMAIL_OPT_OUT", userId, optOut }` (optOut = !checked)
//             and the toggle immediately displays the new state (controlled).
//   • R19.4 — a "preference saved" toast is shown within 1s (synchronous with
//             the dispatch, so effectively immediate).
//   • R19.5 — if the preference data fails to load (modeled here as the
//             signed-in user being unavailable after hydration), show a generic
//             error message and keep the toggle DISABLED until data loads.
//   • R19.6 — while the data is loading, show a Loading_Skeleton.
//
// LAYOUT (Anti AI Slop, R21): a single, restrained settings panel — a Card with
// one label + Switch row — NOT a SaaS hero, NOT a multi-column card grid. Icons
// are lucide-react only (no emoji); elevation stays at the Card default (no
// shadow-xl/2xl). No `any` is used (Requirement 1.8).

import { useEffect, useState } from "react";
import { AlertTriangle, Mail } from "lucide-react";
import { toast } from "sonner";

import { useSession, useStore } from "@/lib/store/AppStoreProvider";

import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/**
 * Duration (ms) of the simulated seed-hydration loading phase. The store is
 * seeded synchronously on mount, but per design.md the page shows a brief
 * Loading_Skeleton so the loading state is demonstrable (R19.6) — mirroring the
 * approach used by the Dashboard segment.
 */
const HYDRATION_DELAY_MS = 450;

/**
 * The restrained settings panel: a single label + description on the left and
 * the email opt-out Switch on the right, inside a Card. `disabled` renders the
 * Switch as a non-interactive (but visible) control for the load-failure state
 * (R19.5). When disabled, `checked` is forced off so no misleading preference
 * is implied.
 */
function EmailPreferencePanel({
  receivesEmail,
  disabled,
  onChange,
}: {
  receivesEmail: boolean;
  disabled: boolean;
  onChange?: (nextReceivesEmail: boolean) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" aria-hidden />
          <CardTitle className="text-base">Email notifications</CardTitle>
        </div>
        <CardDescription>
          Manage the external email notifications NSEW sends you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
          <div className="space-y-1">
            <Label htmlFor="email-opt-out" className="text-sm">
              Receive email notifications
            </Label>
            <p className="text-sm text-muted-foreground">
              {disabled
                ? "Your preference is unavailable right now."
                : receivesEmail
                  ? "You're subscribed to external email notifications."
                  : "You've opted out of external email notifications."}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {/* R19.1 — current preference as one of two discrete states. */}
            <Badge variant={receivesEmail && !disabled ? "secondary" : "outline"}>
              {disabled ? "Unavailable" : receivesEmail ? "Subscribed" : "Opted out"}
            </Badge>
            <Switch
              id="email-opt-out"
              checked={receivesEmail && !disabled}
              disabled={disabled}
              onCheckedChange={(next) => onChange?.(next)}
              aria-label="Receive external email notifications"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function SettingsContent() {
  const { state, dispatch } = useStore();
  const { currentUser } = useSession();

  // Brief, simulated seed-hydration loading phase so the Loading_Skeleton is
  // demonstrable (R19.6, design.md "Rendering Strategy").
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), HYDRATION_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // R19.6 — Loading_Skeleton while the preference data is loading.
  if (isLoading) {
    return (
      <div className="w-full max-w-4xl">
        <PageHeader
          title="Settings"
          description="Manage your notification preferences."
        />
        <div className="rounded-xl border p-6">
          <LoadingSkeleton variant="form" rows={1} />
        </div>
      </div>
    );
  }

  // R19.5 — load-failure state: the signed-in user's preference is unavailable.
  // Show a generic error message and keep the toggle DISABLED until data loads.
  if (currentUser === null) {
    return (
      <div className="w-full max-w-4xl">
        <PageHeader
          title="Settings"
          description="Manage your notification preferences."
        />
        <div
          role="alert"
          className="mb-4 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-foreground"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
            aria-hidden
          />
          <p>
            We couldn&apos;t load your notification preferences. The toggle is
            disabled until your settings are available.
          </p>
        </div>
        <EmailPreferencePanel receivesEmail={false} disabled />
      </div>
    );
  }

  // R19.1 / R19.2 — the toggle reflects the current preference. The store holds
  // the OPT-OUT flag (default false = subscribed); the ENABLED position of the
  // toggle means "receives email", so `checked === !optOut`.
  const optOut = state.emailOptOut[currentUser.id] ?? false;
  const receivesEmail = !optOut;

  async function handleChange(nextReceivesEmail: boolean) {
    if (currentUser === null) {
      return;
    }
    // R19.3 — persist the new preference. The toggle's "opted-out" position is
    // the inverse of the "receives email" position.
    const nextOptOut = !nextReceivesEmail;

    // Optimistic update
    dispatch({
      type: "SET_EMAIL_OPT_OUT",
      userId: currentUser.id,
      optOut: nextOptOut,
    });

    // R19.4 — visible confirmation within 1s (synchronous with the dispatch).
    toast.success("Preference saved", {
      description: nextReceivesEmail
        ? "You'll receive external email notifications."
        : "You've opted out of external email notifications.",
    });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { updateNotificationPreferences } = await import("@/app/actions/settings");
        await updateNotificationPreferences({
          email_notifications_enabled: nextReceivesEmail,
        });
      } catch (err) {
        console.error("Failed to persist notification preference:", err);
      }
    }
  }

  return (
    <div className="w-full max-w-4xl">
      <PageHeader
        title="Settings"
        description="Manage your notification preferences."
      />
      <EmailPreferencePanel
        receivesEmail={receivesEmail}
        disabled={false}
        onChange={handleChange}
      />
    </div>
  );
}
