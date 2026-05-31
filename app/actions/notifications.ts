"use server";

// NSEW Phase 2 — Server Actions for Notifications

import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Notification } from "@/types";

export async function fetchNotifications(): Promise<{
  data: Notification[] | null;
  error: string | null;
}> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Not authenticated" };
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const notifications: Notification[] = (data ?? []).map((row) => ({
      id: row.id,
      user_id: row.user_id,
      type: row.type,
      reference_id: row.reference_id ?? "",
      is_read: row.is_read,
      created_at: row.created_at,
    }));

    return { data: notifications, error: null };
  } catch (err) {
    console.error("fetchNotifications unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function markNotificationRead(
  notificationId: string,
): Promise<{ error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", user.id); // RLS + explicit check

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("markNotificationRead unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}
