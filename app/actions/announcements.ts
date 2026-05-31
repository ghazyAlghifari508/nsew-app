"use server";

// NSEW Phase 2 — Server Actions for Announcements

import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Announcement } from "@/types";

export async function fetchAnnouncements(): Promise<{
  data: Announcement[] | null;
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
      .from("announcements")
      .select("*")
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const announcements: Announcement[] = (data ?? []).map((row) => ({
      id: row.id,
      content: row.content,
      author_id: row.created_by,
      is_pinned: row.pinned,
      created_at: row.created_at,
    }));

    return { data: announcements, error: null };
  } catch (err) {
    console.error("fetchAnnouncements unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function deleteAnnouncement(
  announcementId: string,
): Promise<{ error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    // Check permission (admin, teacher, senior_member)
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      !profile ||
      !["admin", "teacher", "senior_member"].includes(profile.role)
    ) {
      return { error: "Insufficient permissions" };
    }

    const { error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", announcementId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("deleteAnnouncement unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}

export async function togglePinAnnouncement(
  announcementId: string,
  pinned: boolean,
): Promise<{ error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      !profile ||
      !["admin", "teacher", "senior_member"].includes(profile.role)
    ) {
      return { error: "Insufficient permissions" };
    }

    const { error } = await supabase
      .from("announcements")
      .update({ pinned })
      .eq("id", announcementId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("togglePinAnnouncement unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}
