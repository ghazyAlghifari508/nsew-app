"use server";

// NSEW Phase 2 — Server Actions for User Settings / Notification Preferences

import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface NotificationPreferences {
  email_notifications_enabled: boolean;
  in_app_notifications_enabled: boolean;
}

export async function fetchNotificationPreferences(): Promise<{
  data: NotificationPreferences | null;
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
      .from("user_notification_preferences")
      .select("email_notifications_enabled, in_app_notifications_enabled")
      .eq("user_id", user.id)
      .single();

    if (error) {
      // If no row exists, return defaults
      if (error.code === "PGRST116") {
        return {
          data: {
            email_notifications_enabled: true,
            in_app_notifications_enabled: true,
          },
          error: null,
        };
      }
      return { data: null, error: error.message };
    }

    return { data: data as NotificationPreferences, error: null };
  } catch (err) {
    console.error("fetchNotificationPreferences unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function updateNotificationPreferences(
  prefs: Partial<NotificationPreferences>,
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
      .from("user_notification_preferences")
      .upsert(
        {
          user_id: user.id,
          ...prefs,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("updateNotificationPreferences unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}
