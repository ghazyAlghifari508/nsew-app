"use client";

// NSEW Phase 2 Frontend — New Log form island (`/logs/new`, task 16.1)
//
// The interactive `"use client"` island composed by the New_Log_Page Server
// Component. All client state lives here: the in-session store / Active_Role
// (`useStore`, `useSession`), the `react-hook-form` + Zod form, the raw tags
// text buffer, and the brief hydration gate.
//
// Requirement coverage (Requirement 9, Requirement 10, plus 5.3, 5.5, 20.4/5/7):
//   • R9.1  — form with required Log_Type, required content, required visibility,
//             optional tags, optional anonymous option.
//   • R9.2 / R10.1–10.6 — the visibility Select is populated by
//             `resolveVisibilityOptions(activeRole)` (exact per-role sets,
//             most-restrictive-first) and preselects `defaultVisibility(activeRole)`
//             (most restrictive = teacher_only). The per-role sets are NOT
//             hardcoded here — they come straight from `/lib/visibility.ts`.
//   • R10.7 — when the Active_Role changes while the page is displayed, a
//             `useEffect` keyed on `activeRole` reapplies the default visibility
//             (and the offered option set updates because it is recomputed from
//             `activeRole` on every render). The anonymous flag is also reset if
//             the new role no longer offers it.
//   • R9.6 / R9.7 — the anonymous option is HIDDEN for `teacher`
//             (`canManageAnonymousOption(activeRole) === "hidden"`) and OFFERED
//             for senior/intermediate/member ("offered"). The gate is delegated
//             to `/lib/permissions.ts`, not hardcoded.
//   • R9.3, R9.4, R9.5, R9.10, R9.11, R20.4, R20.7 — validation is driven by the
//             shared `newLogSchema` via `zodResolver`; react-hook-form blocks the
//             submit handler until every field passes, so an invalid form can
//             never add a log or navigate (R9.9). Inline `FormMessage`s identify
//             the violated rule (R20.5).
//   • R9.8  — on a valid submit a `Log` is constructed and dispatched via
//             `ADD_LOG` (with resolved tag ids), then `router.push("/logs")`.
//   • R5.3, R5.5 — while the Active_Role is `read_only` the controls are disabled,
//             a view-only message is shown, and submission is blocked (no ADD_LOG,
//             no navigation) — belt-and-braces with the reducer's read-only no-op.
//
// CLIENT-SIDE ID GENERATION (no SSR hydration mismatch): the new log id is
// produced ONLY inside the submit handler, which runs client-side in response to
// a user action — never during render/SSR. `nextLogId()` combines a monotonic
// in-module counter with `Date.now()` for session-unique ids (the store is
// in-memory and reset on reload, so cross-session uniqueness is unnecessary).
//
// TAGS APPROACH (documented): tags are entered as a single COMMA-SEPARATED text
// field. `parseTags` splits on commas, trims each entry, and drops empty
// segments — so a trailing comma or stray whitespace never produces an empty
// tag. The parsed array is written into the RHF `tags` field on every keystroke,
// so `newLogSchema` validates it live (≤10 tags, each ≤30 chars; R9.11). Because
// empty segments are filtered out, the "≥1 char per tag" bound is satisfied by
// construction from the UI while remaining enforced by the schema for safety.
//
// TAG-ID RESOLUTION (documented): `resolveTagIds` maps each entered tag NAME to a
// tag id. If a tag with that name already exists in the store (case-insensitive
// match) its existing id is reused; otherwise a fresh client-side id is generated
// (`tag-custom-<slug>-<counter>`). `ADD_LOG` records the log↔tag associations in
// `logTags`; it does not upsert new `Tag` entities, so a brand-new tag name
// yields an association to a generated id that is not in the tag catalog — an
// acceptable simplification for this frontend-only mock (a real backend would
// upsert the tag). No `any` is used (Requirement 1.8).

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeOff, Plus } from "lucide-react";

import type { Log, LogType, Role, Tag, User } from "@/types";
import { newLogSchema, type NewLogInput } from "@/lib/validation";
import { resolveVisibilityOptions, defaultVisibility } from "@/lib/visibility";
import { canInteract, canManageAnonymousOption } from "@/lib/permissions";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

// --- Fixed Log_Type options (R9.1, R9.4) ------------------------------------
// The four Log_Types in a fixed, data-independent order.
const LOG_TYPE_OPTIONS: readonly { value: LogType; label: string }[] = [
  { value: "experience", label: "Experience" },
  { value: "insight", label: "Insight" },
  { value: "knowledge", label: "Knowledge" },
  { value: "question", label: "Question" },
];

/** Monotonic counter backing `nextLogId` (session lifetime). */
let logIdCounter = 0;

/**
 * Generate a session-unique log id. Called only from the submit handler
 * (client-side, post-interaction), so it never runs during SSR and cannot cause
 * a hydration mismatch.
 */
function nextLogId(): string {
  logIdCounter += 1;
  return `log-${Date.now()}-${logIdCounter}`;
}

/** Monotonic counter backing generated tag ids for previously-unseen names. */
let customTagCounter = 0;

/**
 * Parse the comma-separated tags input into a clean array: split on commas, trim
 * each entry, and drop empty segments. Pure; safe to call on every keystroke.
 */
function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

/** Lowercase slug for a generated tag id (kept readable, ascii-only). */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolve entered tag NAMES to tag ids (see file header). Reuses an existing
 * tag's id on a case-insensitive name match; otherwise generates a fresh id.
 */
function resolveTagIds(tagNames: readonly string[], existingTags: Tag[]): string[] {
  return tagNames.map((name) => {
    const match = existingTags.find(
      (t) => t.name.trim().toLowerCase() === name.trim().toLowerCase(),
    );
    if (match !== undefined) {
      return match.id;
    }
    customTagCounter += 1;
    const slug = slugify(name);
    return `tag-custom-${slug.length > 0 ? slug : "tag"}-${customTagCounter}`;
  });
}

/** Today's date as a date-only ISO string (YYYY-MM-DD), matching the seed shape. */
function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

interface NewLogFormInnerProps {
  /** The signed-in user (the log author). */
  currentUser: User;
  /** The Active_Role used to drive visibility options + anonymous gating. */
  activeRole: Role;
}

/**
 * The form proper, rendered once the session is known. Kept as a child component
 * so its `useForm` runs with a guaranteed non-null `activeRole`/`currentUser`.
 */
function NewLogFormInner({ currentUser, activeRole }: NewLogFormInnerProps) {
  const router = useRouter();
  const { state, dispatch } = useStore();

  // Whether the active role may create content (false iff read_only) — R5.3/5.5.
  const interactive = canInteract(activeRole);
  // Whether to OFFER the anonymous option for this role (R9.6, R9.7).
  const anonymousOffered = canManageAnonymousOption(activeRole) === "offered";

  // Per-role visibility option set, recomputed from `activeRole` on every render
  // so it always reflects the current role (R9.2, R10.1–10.5, R10.7). NOT
  // hardcoded — delegated to `/lib/visibility.ts`.
  const visibilityOptions = useMemo(
    () => resolveVisibilityOptions(activeRole),
    [activeRole],
  );

  // Raw comma-separated tags buffer (the text the user types). The parsed array
  // is mirrored into the RHF `tags` field so the schema validates it live.
  const [tagsText, setTagsText] = useState("");

  // Inline message shown if a read-only user somehow reaches submit (R5.5).
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);

  const form = useForm<NewLogInput>({
    resolver: zodResolver(newLogSchema),
    // `log_type` is intentionally omitted (no preselected type → required, R9.4).
    // `visibility` preselects the most-restrictive option for the role (R10.6).
    defaultValues: {
      content: "",
      visibility: defaultVisibility(activeRole),
      tags: [],
      anonymous: false,
    },
  });

  // R10.7: when the Active_Role changes while on the page, reapply the default
  // visibility for the new role and clear the anonymous flag if the new role no
  // longer offers it. The offered option list itself updates via the memo above.
  useEffect(() => {
    form.setValue("visibility", defaultVisibility(activeRole), {
      shouldValidate: false,
      shouldDirty: false,
    });
    if (canManageAnonymousOption(activeRole) !== "offered") {
      form.setValue("anonymous", false, { shouldValidate: false });
    }
  }, [activeRole, form]);

  // Only invoked by react-hook-form once every field passes `newLogSchema`, so
  // an invalid form can never reach this handler (R9.9 — no add, no navigate).
  async function onValidSubmit(values: NewLogInput) {
    // Belt-and-braces read-only block (R5.3, R5.5): never add or navigate.
    if (!interactive) {
      setBlockedMessage(
        "Your account is view-only, so this log was not created.",
      );
      return;
    }

    const tagNames = values.tags ?? [];
    const logTagIds = resolveTagIds(tagNames, state.tags);

    const log: Log = {
      id: nextLogId(),
      user_id: currentUser.id,
      log_type: values.log_type,
      description: values.content.trim(),
      log_date: todayIsoDate(),
      visibility: values.visibility,
      is_anonymous: values.anonymous ?? false,
      created_at: new Date().toISOString(),
      status: "submitted",
    };

    // Optimistic update to store
    dispatch({ type: "ADD_LOG", log, logTagIds });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { createLog } = await import("@/app/actions/logs");
        await createLog({
          log_type: values.log_type,
          content: values.content.trim(),
          visibility: values.visibility,
          is_anonymous: values.anonymous ?? false,
          tags: tagNames.length > 0 ? tagNames : undefined,
        });
      } catch (err) {
        console.error("Failed to persist log to database:", err);
        // Optimistic update already applied — user sees the log locally
      }
    }

    router.push("/logs");
  }

  return (
    <Form {...form}>
      {/* Read-only view-only notice (R5.5). */}
      {!interactive ? (
        <div
          role="status"
          className="mb-6 flex items-start gap-2 rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground"
        >
          <EyeOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            Your account is view-only. You can review the form below, but
            creating a log is disabled.
          </span>
        </div>
      ) : null}

      <form
        onSubmit={form.handleSubmit(onValidSubmit)}
        noValidate
        className="space-y-6"
      >
        {/* Log type (R9.1, R9.4) */}
        <FormField
          control={form.control}
          name="log_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Log type</FormLabel>
              <Select
                value={field.value ?? ""}
                onValueChange={field.onChange}
                disabled={!interactive}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {LOG_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Content (R9.1, R9.3, R9.10) */}
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea
                  rows={8}
                  placeholder="Record your experience, insight, knowledge, or question…"
                  disabled={!interactive}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Up to 5,000 characters.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Visibility (R9.2, R9.5, R10.1–10.7) */}
        <FormField
          control={form.control}
          name="visibility"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Visibility</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!interactive}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose who can see this" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {visibilityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Defaults to the most restrictive option for your role.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags (R9.1, R9.11) — comma-separated; parsed into the array field */}
        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <FormControl>
                <Input
                  value={tagsText}
                  placeholder="Optional, comma-separated (e.g. Meditation, Ethics)"
                  disabled={!interactive}
                  onChange={(event) => {
                    const raw = event.target.value;
                    setTagsText(raw);
                    field.onChange(parseTags(raw));
                  }}
                  onBlur={field.onBlur}
                />
              </FormControl>
              <FormDescription>
                Up to 10 tags, each up to 30 characters.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Anonymous option — OFFERED only for senior/intermediate/member
            (R9.7); HIDDEN entirely for teacher (R9.6) and non-offering roles. */}
        {anonymousOffered ? (
          <FormField
            control={form.control}
            name="anonymous"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center gap-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value ?? false}
                    disabled={!interactive}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />
                </FormControl>
                <div className="space-y-0.5">
                  <FormLabel className="font-normal">
                    Post anonymously
                  </FormLabel>
                  <FormDescription>
                    Your name will be hidden from other members on this log.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />
        ) : null}

        {/* Blocked-submission notice for read-only (R5.5). */}
        {blockedMessage !== null ? (
          <p role="alert" className="text-[0.8rem] font-medium text-destructive">
            {blockedMessage}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-2 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/logs")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!interactive || form.formState.isSubmitting}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Create log
          </Button>
        </div>
      </form>
    </Form>
  );
}

/**
 * Outer island: applies the brief client hydration gate (the store / Active_Role
 * are client state, so the server render carries no signed-in user), then guards
 * the signed-out case before rendering the form. The `(app)` layout already
 * redirects when signed out; this guard keeps the component total and type-safe.
 */
export function NewLogForm() {
  const { currentUser, activeRole } = useSession();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <LoadingSkeleton variant="form" rows={4} />;
  }

  if (currentUser === null || activeRole === null) {
    // Signed out: the (app) layout handles the redirect; render nothing here.
    return null;
  }

  return <NewLogFormInner currentUser={currentUser} activeRole={activeRole} />;
}
