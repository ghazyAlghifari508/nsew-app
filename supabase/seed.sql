-- NSEW Phase 2 — Seed Data
-- Run AFTER the migration. Creates test users and sample data.
--
-- IMPORTANT: The user IDs here must match the auth.users entries you create
-- in Supabase Auth. Create auth users first (via Supabase Dashboard or CLI),
-- then run this seed with the matching UUIDs.
--
-- Password convention for all seed users: <username>-pw
-- (e.g., evance@nsew.school / evance-pw)

-- ============================================================================
-- USERS (create these in Supabase Auth first with matching UUIDs)
-- ============================================================================
-- You'll need to create auth users via Supabase Dashboard or CLI first,
-- then insert matching profiles here. Example UUIDs below are placeholders.

INSERT INTO public.users (id, email, username, display_name, role, rank, status) VALUES
  ('00000000-0000-0000-0000-000000000001', 'evance@nsew.school', 'evance', 'Eleanor Vance', 'admin', NULL, 'active'),
  ('00000000-0000-0000-0000-000000000002', 'mthorne@nsew.school', 'mthorne', 'Marcus Thorne', 'teacher', NULL, 'active'),
  ('00000000-0000-0000-0000-000000000003', 'hbrandt@nsew.school', 'hbrandt', 'Helena Brandt', 'teacher', NULL, 'active'),
  ('00000000-0000-0000-0000-000000000004', 'acole@nsew.school', 'acole', 'Adrian Cole', 'senior_member', 'senior_member', 'active'),
  ('00000000-0000-0000-0000-000000000005', 'rhart@nsew.school', 'rhart', 'Rosalind Hart', 'senior_member', 'senior_member', 'active'),
  ('00000000-0000-0000-0000-000000000006', 'trenn@nsew.school', 'trenn', 'Tobias Renn', 'intermediate_member', 'intermediate_member', 'active'),
  ('00000000-0000-0000-0000-000000000007', 'msolano@nsew.school', 'msolano', 'Mira Solano', 'intermediate_member', 'intermediate_member', 'active'),
  ('00000000-0000-0000-0000-000000000008', 'dfrost@nsew.school', 'dfrost', 'Daniel Frost', 'member', 'member', 'active'),
  ('00000000-0000-0000-0000-000000000009', 'pnair@nsew.school', 'pnair', 'Priya Nair', 'member', 'member', 'active'),
  ('00000000-0000-0000-0000-000000000010', 'omaddox@nsew.school', 'omaddox', NULL, 'member', 'member', 'active'),
  ('00000000-0000-0000-0000-000000000011', 'cwebb@nsew.school', 'cwebb', 'Cassian Webb', 'read_only', NULL, 'active')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TAGS
-- ============================================================================
INSERT INTO public.tags (id, name) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'meditation'),
  ('a0000000-0000-0000-0000-000000000002', 'symbolism'),
  ('a0000000-0000-0000-0000-000000000003', 'ritual'),
  ('a0000000-0000-0000-0000-000000000004', 'astrology'),
  ('a0000000-0000-0000-0000-000000000005', 'kabbalah'),
  ('a0000000-0000-0000-0000-000000000006', 'alchemy'),
  ('a0000000-0000-0000-0000-000000000007', 'divination'),
  ('a0000000-0000-0000-0000-000000000008', 'hermetics')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- ANNOUNCEMENTS
-- ============================================================================
INSERT INTO public.announcements (id, title, content, pinned, created_by, created_at) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Term Schedule', 'The new term begins on January 15th. Please review the updated schedule.', TRUE, '00000000-0000-0000-0000-000000000001', '2025-12-01T09:00:00Z'),
  ('b0000000-0000-0000-0000-000000000002', 'Library Update', 'New books have been added to the digital library. Check the catalog for recent additions.', TRUE, '00000000-0000-0000-0000-000000000002', '2025-11-28T14:00:00Z'),
  ('b0000000-0000-0000-0000-000000000003', NULL, 'Monthly study group meets this Saturday at 10am. All members welcome.', FALSE, '00000000-0000-0000-0000-000000000004', '2025-11-25T10:00:00Z'),
  ('b0000000-0000-0000-0000-000000000004', NULL, 'Reminder: please submit your practice logs before the end of the month.', FALSE, '00000000-0000-0000-0000-000000000002', '2025-11-20T08:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- LOGS (sample — 10 entries covering all types and visibilities)
-- ============================================================================
INSERT INTO public.logs (id, user_id, content, log_type, visibility, is_anonymous, status, created_at) VALUES
  ('c0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000008', 'Practiced the Lesser Banishing Ritual of the Pentagram for the first time. The visualization of the archangels was vivid.', 'experience', 'public', FALSE, 'submitted', '2025-11-01T08:00:00Z'),
  ('c0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000006', 'Realized that the four elements correspond not just to physical states but to modes of consciousness.', 'insight', 'teacher_senior', FALSE, 'submitted', '2025-11-03T10:00:00Z'),
  ('c0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'Notes on the Sepher Yetzirah: the 32 paths correspond to the 10 sephiroth plus 22 Hebrew letters.', 'knowledge', 'public', FALSE, 'submitted', '2025-11-05T14:00:00Z'),
  ('c0000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000009', 'How does one reconcile the concept of divine will with personal agency in Hermetic philosophy?', 'question', 'teacher_only', TRUE, 'submitted', '2025-11-07T09:00:00Z'),
  ('c0000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000006', 'During morning meditation, experienced a spontaneous vision of a golden door. Lasted about 30 seconds.', 'experience', 'teacher_intermediate', FALSE, 'submitted', '2025-11-10T07:00:00Z'),
  ('c0000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000004', 'The alchemical stages (nigredo, albedo, citrinitas, rubedo) map onto psychological transformation.', 'insight', 'public', FALSE, 'submitted', '2025-11-12T16:00:00Z'),
  ('c0000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000008', 'Compiled a comparison table of planetary correspondences across different traditions.', 'knowledge', 'teacher_senior_intermediate', FALSE, 'submitted', '2025-11-15T11:00:00Z'),
  ('c0000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000007', 'What is the recommended sequence for studying the Major Arcana in relation to the Tree of Life?', 'question', 'public', FALSE, 'submitted', '2025-11-18T13:00:00Z'),
  ('c0000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000005', 'Attempted scrying with a black mirror. Initial sessions produced only hypnagogic imagery.', 'experience', 'teacher_only', TRUE, 'submitted', '2025-11-20T20:00:00Z'),
  ('c0000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000009', 'The concept of egregores helps explain how group rituals amplify individual intent.', 'insight', 'public', FALSE, 'submitted', '2025-11-22T15:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- COMMENTS
-- ============================================================================
INSERT INTO public.comments (id, log_id, user_id, content, created_at) VALUES
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Well done on your first LBRP. The vividness of visualization improves with consistent practice.', '2025-11-01T12:00:00Z'),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 'I remember my first time — it gets more natural after a few weeks.', '2025-11-01T14:00:00Z'),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'Excellent summary. Consider also how the mother, double, and single letters map to the paths.', '2025-11-06T09:00:00Z'),
  ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000006', 'This resonates with Jung''s individuation process. Have you read his work on alchemy?', '2025-11-13T10:00:00Z'),
  ('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000002', 'Start with the Fool''s journey narrative, then map each card to its corresponding path on the Tree.', '2025-11-19T08:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- BOOKS
-- ============================================================================
INSERT INTO public.books (id, title, description, file_url, file_type, uploaded_by, created_at) VALUES
  ('e0000000-0000-0000-0000-000000000001', 'The Kybalion', 'A study of the Hermetic philosophy of ancient Egypt and Greece, presenting seven universal principles.', '/books/kybalion.pdf', 'pdf', '00000000-0000-0000-0000-000000000001', '2025-10-01T09:00:00Z'),
  ('e0000000-0000-0000-0000-000000000002', 'Mystical Qabalah', 'Dion Fortune''s comprehensive guide to the Western mystery tradition and the Tree of Life.', '/books/mystical-qabalah.epub', 'epub', '00000000-0000-0000-0000-000000000001', '2025-10-05T09:00:00Z'),
  ('e0000000-0000-0000-0000-000000000003', 'The Golden Dawn', 'Complete system of ceremonial magic as practiced by the Hermetic Order of the Golden Dawn.', '/books/golden-dawn.pdf', 'pdf', '00000000-0000-0000-0000-000000000002', '2025-10-10T09:00:00Z'),
  ('e0000000-0000-0000-0000-000000000004', 'Liber Null', 'Peter Carroll''s foundational text on chaos magic and practical sorcery.', '/books/liber-null.epub', 'epub', '00000000-0000-0000-0000-000000000002', '2025-10-15T09:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- BOOK NOTES
-- ============================================================================
INSERT INTO public.book_notes (id, book_id, author_id, content, attachment_url, created_at) VALUES
  ('f0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 'Chapter 3 on the Principle of Vibration is particularly relevant to understanding mantra practice.', NULL, '2025-10-20T10:00:00Z'),
  ('f0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'I recommend reading this alongside Atkinson''s other works for fuller context.', NULL, '2025-10-22T14:00:00Z'),
  ('f0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000005', 'The pathworking exercises in chapters 15-20 are excellent for guided meditation.', '/notes/qabalah-paths.pdf', '2025-10-25T09:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- LOG TAGS
-- ============================================================================
INSERT INTO public.log_tags (log_id, tag_id) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003'),
  ('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000005'),
  ('c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001'),
  ('c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000006'),
  ('c0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000004'),
  ('c0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000005'),
  ('c0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000007')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- BOOK TAGS
-- ============================================================================
INSERT INTO public.book_tags (book_id, tag_id) VALUES
  ('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000008'),
  ('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000005'),
  ('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003'),
  ('e0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000003')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================
INSERT INTO public.notifications (id, user_id, type, title, message, reference_id, is_read, created_at) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'log_submitted_for_review', 'New log for review', 'Daniel Frost submitted a new experience log.', 'c0000000-0000-0000-0000-000000000001', FALSE, '2025-11-01T08:05:00Z'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000008', 'new_comment', 'New comment', 'Marcus Thorne commented on your log.', 'd0000000-0000-0000-0000-000000000001', FALSE, '2025-11-01T12:05:00Z'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000008', 'new_comment', 'New comment', 'Adrian Cole commented on your log.', 'd0000000-0000-0000-0000-000000000002', TRUE, '2025-11-01T14:05:00Z'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'new_announcement', 'New announcement', 'A new announcement has been posted.', 'b0000000-0000-0000-0000-000000000001', TRUE, '2025-12-01T09:05:00Z')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- USER NOTIFICATION PREFERENCES
-- ============================================================================
INSERT INTO public.user_notification_preferences (user_id, email_notifications_enabled, in_app_notifications_enabled) VALUES
  ('00000000-0000-0000-0000-000000000001', TRUE, TRUE),
  ('00000000-0000-0000-0000-000000000002', TRUE, TRUE),
  ('00000000-0000-0000-0000-000000000008', FALSE, TRUE)
ON CONFLICT (user_id) DO NOTHING;
