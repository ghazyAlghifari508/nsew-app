"use server";

// NSEW Phase 2 — Server Actions for Comments
//
// Server-side actions for comment CRUD. Auth + role checks enforced.
// RLS provides the database-level security layer.

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { Comment } from "@/types";

// ---- Schemas ----

const createCommentSchema = z.object({
  log_id: z.string().uuid(),
  content: z.string().min(1).max(1000),
});

// ---- Actions ----

export async function fetchCommentsByLogId(
  logId: string,
): Promise<{ data: Comment[] | null; error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Not authenticated" };
    }

    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("log_id", logId)
      .order("created_at", { ascending: true });

    if (error) {
      return { data: null, error: error.message };
    }

    const comments: Comment[] = (data ?? []).map((row) => ({
      id: row.id,
      log_id: row.log_id,
      user_id: row.user_id,
      content: row.content,
      created_at: row.created_at,
    }));

    return { data: comments, error: null };
  } catch (err) {
    console.error("fetchCommentsByLogId unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function createComment(
  input: z.infer<typeof createCommentSchema>,
): Promise<{ data: Comment | null; error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Not authenticated" };
    }

    // Check user is not read_only
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role === "read_only") {
      return { data: null, error: "Read-only users cannot post comments" };
    }

    // Validate input
    const parsed = createCommentSchema.safeParse(input);
    if (!parsed.success) {
      return { data: null, error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    // Verify the log exists
    const { data: log } = await supabase
      .from("logs")
      .select("id")
      .eq("id", parsed.data.log_id)
      .single();

    if (!log) {
      return { data: null, error: "Log not found" };
    }

    // Insert comment
    const { data: newComment, error: insertError } = await supabase
      .from("comments")
      .insert({
        log_id: parsed.data.log_id,
        user_id: user.id,
        content: parsed.data.content,
      })
      .select()
      .single();

    if (insertError || !newComment) {
      return { data: null, error: insertError?.message ?? "Failed to create comment" };
    }

    const comment: Comment = {
      id: newComment.id,
      log_id: newComment.log_id,
      user_id: newComment.user_id,
      content: newComment.content,
      created_at: newComment.created_at,
    };

    return { data: comment, error: null };
  } catch (err) {
    console.error("createComment unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}
