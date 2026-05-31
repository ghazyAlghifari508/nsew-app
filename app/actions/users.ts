"use server";

// NSEW Phase 2 — Server Actions for Users

import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MemberRank, User } from "@/types";

export async function fetchUsers(): Promise<{
  data: User[] | null;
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
      .from("users")
      .select("id, email, username, display_name, role, rank, created_at")
      .order("username");

    if (error) {
      return { data: null, error: error.message };
    }

    const users: User[] = (data ?? []).map((row) => ({
      id: row.id,
      email: row.email,
      username: row.username,
      display_name: row.display_name ?? undefined,
      role: row.role,
      rank: row.rank ?? null,
      created_at: row.created_at,
    }));

    return { data: users, error: null };
  } catch (err) {
    console.error("fetchUsers unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function updateUserRole(
  userId: string,
  role: string,
): Promise<{ error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    // Only admin can change roles
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return { error: "Only admins can change user roles" };
    }

    const { error } = await supabase
      .from("users")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("updateUserRole unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}

export async function updateUserRank(
  userId: string,
  rank: MemberRank,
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

    if (profile?.role !== "admin") {
      return { error: "Only admins can change user ranks" };
    }

    const { error } = await supabase
      .from("users")
      .update({ rank, updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("updateUserRank unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}

export async function suspendUser(
  userId: string,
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

    if (profile?.role !== "admin") {
      return { error: "Only admins can suspend users" };
    }

    const { error } = await supabase
      .from("users")
      .update({
        role: "read_only",
        status: "suspended",
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("suspendUser unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}
