"use server";

// NSEW Phase 2 — Server Actions for Books and Book Notes

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { Book, BookNote, Tag, BookTag } from "@/types";

export async function fetchBooks(): Promise<{
  data: Book[] | null;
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
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const books: Book[] = (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      file_url: row.file_url,
      uploaded_by: row.uploaded_by,
      created_at: row.created_at,
      file_format: row.file_type as Book["file_format"],
    }));

    return { data: books, error: null };
  } catch (err) {
    console.error("fetchBooks unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function fetchBookById(bookId: string): Promise<{
  data: Book | null;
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
      .from("books")
      .select("*")
      .eq("id", bookId)
      .single();

    if (error || !data) {
      return { data: null, error: "Book not found" };
    }

    const book: Book = {
      id: data.id,
      title: data.title,
      description: data.description,
      file_url: data.file_url,
      uploaded_by: data.uploaded_by,
      created_at: data.created_at,
      file_format: data.file_type as Book["file_format"],
    };

    return { data: book, error: null };
  } catch (err) {
    console.error("fetchBookById unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function fetchBookNotes(bookId: string): Promise<{
  data: BookNote[] | null;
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
      .from("book_notes")
      .select("*")
      .eq("book_id", bookId)
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const notes: BookNote[] = (data ?? []).map((row) => ({
      id: row.id,
      book_id: row.book_id,
      author_id: row.author_id,
      content: row.content,
      attachment_url: row.attachment_url,
      created_at: row.created_at,
    }));

    return { data: notes, error: null };
  } catch (err) {
    console.error("fetchBookNotes unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

const createNoteSchema = z.object({
  book_id: z.string().uuid(),
  content: z.string().min(1).max(5000),
});

export async function createBookNote(
  input: z.infer<typeof createNoteSchema>,
): Promise<{ data: BookNote | null; error: string | null }> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "Not authenticated" };
    }

    // Check permission
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      !profile ||
      !["admin", "teacher", "senior_member"].includes(profile.role)
    ) {
      return { data: null, error: "Insufficient permissions" };
    }

    const parsed = createNoteSchema.safeParse(input);
    if (!parsed.success) {
      return { data: null, error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    const { data: newNote, error: insertError } = await supabase
      .from("book_notes")
      .insert({
        book_id: parsed.data.book_id,
        author_id: user.id,
        content: parsed.data.content,
      })
      .select()
      .single();

    if (insertError || !newNote) {
      return { data: null, error: insertError?.message ?? "Failed to create note" };
    }

    return {
      data: {
        id: newNote.id,
        book_id: newNote.book_id,
        author_id: newNote.author_id,
        content: newNote.content,
        attachment_url: newNote.attachment_url,
        created_at: newNote.created_at,
      },
      error: null,
    };
  } catch (err) {
    console.error("createBookNote unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function deleteBookNote(
  noteId: string,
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
      .from("book_notes")
      .delete()
      .eq("id", noteId);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("deleteBookNote unexpected error:", err);
    return { error: "An unexpected error occurred" };
  }
}

export async function fetchTags(): Promise<{
  data: Tag[] | null;
  error: string | null;
}> {
  try {
    const supabase = createServerSupabaseClient();

    const { data, error } = await supabase
      .from("tags")
      .select("*")
      .order("name");

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data as Tag[], error: null };
  } catch (err) {
    console.error("fetchTags unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}

export async function fetchBookTags(): Promise<{
  data: BookTag[] | null;
  error: string | null;
}> {
  try {
    const supabase = createServerSupabaseClient();

    const { data, error } = await supabase.from("book_tags").select("*");

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data as BookTag[], error: null };
  } catch (err) {
    console.error("fetchBookTags unexpected error:", err);
    return { data: null, error: "An unexpected error occurred" };
  }
}
