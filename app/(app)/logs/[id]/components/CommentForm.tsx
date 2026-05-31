"use client";

// NSEW Phase 2 Frontend — Comment input (task 15.2, R8.4, R8.5, R8.8, R8.9)
//
// The comment composer for the Log_Detail_Page. Rendered ONLY by
// `LogDetailClient` when `canInteract(activeRole)` is true AND the log has
// loaded (not a Loading_Skeleton / not-found Empty_State) — see R8.4, R8.10.
//
// Form runtime: `react-hook-form` + `@hookform/resolvers/zod` driving the shared
// `commentSchema` (1–1000 chars, at least one non-whitespace character). The
// inline `FormMessage` renders the schema's validation copy:
//   • empty / whitespace-only → "comment is required" rule (R8.5)
//   • > 1000 characters       → max-length rule (R8.9)
// In both failure cases react-hook-form blocks the submit handler from firing
// (so no comment is added — R8.5/R8.9 "prevent submission") and the typed text
// is RETAINED because the field stays controlled by RHF and is only `reset()`
// after a SUCCESSFUL submit (R8.5/R8.9 "retain the entered text").
//
// Comment id generation (R8.8): ids are produced ONLY inside the submit handler,
// which runs client-side in response to a user action — never during SSR — so
// there is no server/client hydration mismatch. `nextCommentId()` combines a
// monotonic in-module counter with `Date.now()` so every id is unique within the
// session (the store is in-memory and reset on reload, so cross-session
// uniqueness is unnecessary).
//
// No `any` is used (Requirement 1.8).

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";

import type { Comment } from "@/types";
import { commentSchema, type CommentInput } from "@/lib/validation";
import { useStore } from "@/lib/store/AppStoreProvider";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

/**
 * Monotonic counter backing `nextCommentId`. Module-scoped so it persists across
 * renders/components for the life of the session.
 */
let commentIdCounter = 0;

/**
 * Generate a session-unique comment id. Called only from the submit handler
 * (client-side, post-interaction), so it never runs during SSR and cannot cause
 * a hydration mismatch. The counter guarantees uniqueness even within the same
 * millisecond; `Date.now()` keeps ids readable/ordered.
 */
function nextCommentId(): string {
  commentIdCounter += 1;
  return `comment-${Date.now()}-${commentIdCounter}`;
}

export interface CommentFormProps {
  /** The log this comment is attached to. */
  logId: string;
  /** The signed-in user's id, used as the comment author. */
  currentUserId: string;
}

/**
 * The controlled comment composer. On a valid submit it constructs a `Comment`
 * and dispatches `ADD_COMMENT`; the thread re-renders from the store, so the new
 * comment appears immediately (R8.8). The field is cleared only after success.
 */
export function CommentForm({ logId, currentUserId }: CommentFormProps) {
  const { dispatch } = useStore();

  const form = useForm<CommentInput>({
    resolver: zodResolver(commentSchema),
    defaultValues: { content: "" },
  });

  // Only invoked by react-hook-form once `content` passes `commentSchema`, so an
  // empty/whitespace-only or over-length comment can never reach this handler
  // (R8.5, R8.9 "prevent submission").
  async function onValidSubmit(values: CommentInput) {
    const comment: Comment = {
      id: nextCommentId(),
      log_id: logId,
      user_id: currentUserId,
      content: values.content.trim(),
      created_at: new Date().toISOString(),
    };

    // Optimistic update
    dispatch({ type: "ADD_COMMENT", comment });
    // Clear the composer only after a successful append (R8.8).
    form.reset({ content: "" });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { createComment } = await import("@/app/actions/comments");
        await createComment({
          log_id: logId,
          content: values.content.trim(),
        });
      } catch (err) {
        console.error("Failed to persist comment to database:", err);
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onValidSubmit)} noValidate className="space-y-3">
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Add a comment</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder="Share a thoughtful response…"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            <Send className="h-4 w-4" aria-hidden="true" />
            Post comment
          </Button>
        </div>
      </form>
    </Form>
  );
}
