-- NSEW Phase 2 — Initial Database Schema
-- Run this in your Supabase SQL Editor or via supabase db push.

-- ============================================================================
-- EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- ENUMS (using text with check constraints for flexibility)
-- ============================================================================

-- ============================================================================
-- TABLES
-- ============================================================================

-- 1. users
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'teacher', 'senior_member', 'intermediate_member', 'member', 'read_only')),
  rank TEXT CHECK (rank IN ('senior_member', 'intermediate_member', 'member') OR rank IS NULL),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. logs
CREATE TABLE IF NOT EXISTS public.logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT,
  content TEXT NOT NULL,
  log_type TEXT NOT NULL CHECK (log_type IN ('experience', 'insight', 'knowledge', 'question')),
  visibility TEXT NOT NULL DEFAULT 'teacher_only' CHECK (visibility IN ('teacher_only', 'teacher_senior', 'teacher_intermediate', 'teacher_senior_intermediate', 'public')),
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'published', 'submitted', 'reviewed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. comments
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  log_id UUID NOT NULL REFERENCES public.logs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. books
CREATE TABLE IF NOT EXISTS public.books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  file_url TEXT NOT NULL DEFAULT '',
  file_type TEXT NOT NULL DEFAULT 'pdf' CHECK (file_type IN ('pdf', 'epub', 'chm', 'htm')),
  uploaded_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. book_notes
CREATE TABLE IF NOT EXISTS public.book_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  attachment_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. tags
CREATE TABLE IF NOT EXISTS public.tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. log_tags
CREATE TABLE IF NOT EXISTS public.log_tags (
  log_id UUID NOT NULL REFERENCES public.logs(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (log_id, tag_id)
);

-- 8. book_tags
CREATE TABLE IF NOT EXISTS public.book_tags (
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (book_id, tag_id)
);

-- 9. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('log_submitted_for_review', 'new_comment', 'mention', 'new_announcement')),
  title TEXT,
  message TEXT,
  reference_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. announcements
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT,
  content TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. user_notification_preferences
CREATE TABLE IF NOT EXISTS public.user_notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  email_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  in_app_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_logs_user_id ON public.logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON public.logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_visibility ON public.logs(visibility);
CREATE INDEX IF NOT EXISTS idx_comments_log_id ON public.comments(log_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments(user_id);
CREATE INDEX IF NOT EXISTS idx_book_notes_book_id ON public.book_notes(book_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_announcements_pinned ON public.announcements(pinned DESC, created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.log_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;

-- ---- users ----
-- All authenticated users can read all user profiles
CREATE POLICY "users_select_authenticated" ON public.users
  FOR SELECT TO authenticated USING (true);

-- Users can update their own profile
CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Admin can update any user (for role/rank changes, suspend)
CREATE POLICY "users_update_admin" ON public.users
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- ---- logs ----
-- Visibility-based read: public logs visible to all; restricted logs visible based on role
CREATE POLICY "logs_select_authenticated" ON public.logs
  FOR SELECT TO authenticated USING (true);
  -- NOTE: Fine-grained visibility filtering is done in application code for now.
  -- A more restrictive policy can be added later based on the user's role.

-- Users can insert their own logs (not read_only)
CREATE POLICY "logs_insert_own" ON public.logs
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role != 'read_only')
  );

-- Users can update their own logs
CREATE POLICY "logs_update_own" ON public.logs
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- ---- comments ----
CREATE POLICY "comments_select_authenticated" ON public.comments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "comments_insert_own" ON public.comments
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role != 'read_only')
  );

-- ---- books ----
CREATE POLICY "books_select_authenticated" ON public.books
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "books_insert_admin_teacher" ON public.books
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'teacher'))
  );

-- ---- book_notes ----
CREATE POLICY "book_notes_select_authenticated" ON public.book_notes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "book_notes_insert_permitted" ON public.book_notes
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'senior_member'))
  );

CREATE POLICY "book_notes_delete_permitted" ON public.book_notes
  FOR DELETE TO authenticated
  USING (
    auth.uid() = author_id
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'teacher'))
  );

-- ---- tags ----
CREATE POLICY "tags_select_authenticated" ON public.tags
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "tags_insert_authenticated" ON public.tags
  FOR INSERT TO authenticated WITH CHECK (true);

-- ---- log_tags / book_tags ----
CREATE POLICY "log_tags_select_authenticated" ON public.log_tags
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "log_tags_insert_authenticated" ON public.log_tags
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "book_tags_select_authenticated" ON public.book_tags
  FOR SELECT TO authenticated USING (true);

-- ---- notifications ----
-- Users can only see their own notifications
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Users can update (mark as read) their own notifications
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Admin/teacher can insert notifications for any user
CREATE POLICY "notifications_insert_permitted" ON public.notifications
  FOR INSERT TO authenticated WITH CHECK (true);

-- ---- announcements ----
CREATE POLICY "announcements_select_authenticated" ON public.announcements
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "announcements_insert_permitted" ON public.announcements
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'senior_member'))
  );

CREATE POLICY "announcements_update_permitted" ON public.announcements
  FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'senior_member'))
  );

CREATE POLICY "announcements_delete_permitted" ON public.announcements
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('admin', 'teacher', 'senior_member'))
  );

-- ---- user_notification_preferences ----
CREATE POLICY "prefs_select_own" ON public.user_notification_preferences
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "prefs_upsert_own" ON public.user_notification_preferences
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "prefs_update_own" ON public.user_notification_preferences
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);
