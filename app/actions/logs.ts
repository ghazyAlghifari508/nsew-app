"use server";

// NSEW Phase 2 — Server Actions for Logs
//
// These actions run on the server and interact with Supabase directly.
// They enforce auth checks and use Zod for input validation.
// RLS provides the database-level security layer.

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { Log, LogType, VisibilityOption } from "@/types";

// ---- Schemas ----

const createLogSchema = z.object({
  log_type: z.enum(["experience", "insight", "knowledge", "question"]),
  content: z.string().min(1).max(5000),
  visibility: z.enum([
    "teacher_only",
    "teacher_senior",
    "teacher_intermediate",
    "teacher_senior_intermediate",
    "public",
  ]),
  is_anonymous: z.boolean().optional().default(false),
  tags: z.array(z.string().min(1).max(30)).max(10).optional(),
});

// ---- Actions ----

export async function fetchLogs(options?: {
  userId?: string;
  logType?: LogType | "all";
  visibility?: VisibilityOption | "all";
}): Promise<{ data: Log[] | null; error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Not authenticated" };
    }

    let query = supabase
      .from("logs")
      .select("*")
      .order("created_at", { ascending: false });

    // Filter by user if specified
    if (options?.userId) {
      query = query.eq("user_id", options.userId);
    }

    // Filter by log type
    if (options?.logType && options.logType !== "all") {
      query = query.eq("log_type", options.logType);
    }

    // Filter by visibility
    if (options?.visibility && options.visibility !== "all") {
      query = query.eq("visibility", options.visibility);
    }

    const { data, error } = await query;

    if (error) {
      console.error("fetchLogs error:", error.message);
      return { data: null, error: error.message };
    }

    // Map to our Log type (database uses 'content', frontend uses 'description')
    const logs: Log[] = (data ?? []).map((row) => ({
      id: row.id,
      user_id: row.user_id,
      log_type: row.log_type as LogType,
      description: row.content, // DB column 'content' maps to frontend 'description'
      log_date: row.created_at, // Use created_at as log_date
      visibility: row.visibility as VisibilityOption,
      is_anonymous: row.is_anonymous,
      created_at: row.created_at,
      status: row.status as "draft" | "submitted",
    }));

    return { data: logs, error: null };
  } catch (err) {
    console.error("fetchLogs unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function fetchLogById(
  logId: string,
): Promise<{ data: Log | null; error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Not authenticated" };
    }

    const { data, error } = await supabase
      .from("logs")
      .select("*")
      .eq("id", logId)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    if (!data) {
      return { data: null, error: "Log not found" };
    }

    const log: Log = {
      id: data.id,
      user_id: data.user_id,
      log_type: data.log_type as LogType,
      description: data.content,
      log_date: data.created_at,
      visibility: data.visibility as VisibilityOption,
      is_anonymous: data.is_anonymous,
      created_at: data.created_at,
      status: data.status as "draft" | "submitted",
    };

    return { data: log, error: null };
  } catch (err) {
    console.error("fetchLogById unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function createLog(
  input: z.infer<typeof createLogSchema>,
): Promise<{ data: Log | null; error: string | null }> {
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
      return { data: null, error: "Read-only users cannot create logs" };
    }

    // Validate input
    const parsed = createLogSchema.safeParse(input);
    if (!parsed.success) {
      return { data: null, error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    const { log_type, content, visibility, is_anonymous, tags } = parsed.data;

    // Insert the log
    const { data: newLog, error: insertError } = await supabase
      .from("logs")
      .insert({
        user_id: user.id,
        content,
        log_type,
        visibility,
        is_anonymous,
        status: "submitted",
      })
      .select()
      .single();

    if (insertError || !newLog) {
      return { data: null, error: insertError?.message ?? "Failed to create log" };
    }

    // Handle tags if provided
    if (tags && tags.length > 0) {
      for (const tagName of tags) {
        // Upsert tag
        const { data: tag } = await supabase
          .from("tags")
          .upsert({ name: tagName }, { onConflict: "name" })
          .select("id")
          .single();

        if (tag) {
          // Link tag to log
          await supabase
            .from("log_tags")
            .insert({ log_id: newLog.id, tag_id: tag.id });
        }
      }
    }

    const log: Log = {
      id: newLog.id,
      user_id: newLog.user_id,
      log_type: newLog.log_type as LogType,
      description: newLog.content,
      log_date: newLog.created_at,
      visibility: newLog.visibility as VisibilityOption,
      is_anonymous: newLog.is_anonymous,
      created_at: newLog.created_at,
      status: newLog.status as "draft" | "submitted",
    };

    return { data: log, error: null };
  } catch (err) {
    console.error("createLog unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}
