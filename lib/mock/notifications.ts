// NSEW Phase 2 Frontend — mock notification seed (Requirement 1.6; supports R16)
//
// Covers ALL FOUR NotificationType values:
//   - log_submitted_for_review  (reference_id -> a log id)
//   - new_comment               (reference_id -> a comment id)
//   - mention                   (reference_id -> a comment id where the user is mentioned)
//   - new_announcement          (reference_id -> an announcement id)
// A mix of read and unread (R16.3). Each notification is addressed to a specific
// recipient `user_id` so per-user selection (R16.1) works; multiple recipients
// are represented (teachers receive review notices, members receive comment/
// mention/announcement notices). created_at varies for newest-first order (R16.1).
// Every reference_id points to an entity that exists in the other seeds.

import type { Notification } from "@/types";

export const notifications: Notification[] = [
  // Teacher receives a "submitted for review" notice for a public log.
  {
    id: "notif-001",
    user_id: "user-teacher-1",
    type: "log_submitted_for_review",
    reference_id: "log-008",
    is_read: false,
    created_at: "2025-11-08T13:01:00.000Z",
  },
  {
    id: "notif-002",
    user_id: "user-teacher-1",
    type: "log_submitted_for_review",
    reference_id: "log-002",
    is_read: true,
    created_at: "2025-10-05T18:11:00.000Z",
  },
  // Member receives a new-comment notice on their own log.
  {
    id: "notif-003",
    user_id: "user-member-1",
    type: "new_comment",
    reference_id: "comment-001",
    is_read: false,
    created_at: "2025-09-26T08:16:00.000Z",
  },
  {
    id: "notif-004",
    user_id: "user-member-1",
    type: "new_comment",
    reference_id: "comment-002",
    is_read: true,
    created_at: "2025-09-27T10:01:00.000Z",
  },
  {
    id: "notif-005",
    user_id: "user-member-1",
    type: "new_announcement",
    reference_id: "announcement-001",
    is_read: false,
    created_at: "2025-12-01T09:05:00.000Z",
  },
  // Mention: member-2 is mentioned in a comment thread.
  {
    id: "notif-006",
    user_id: "user-member-2",
    type: "mention",
    reference_id: "comment-005",
    is_read: false,
    created_at: "2025-11-16T12:21:00.000Z",
  },
  {
    id: "notif-007",
    user_id: "user-member-2",
    type: "new_comment",
    reference_id: "comment-003",
    is_read: true,
    created_at: "2025-10-13T09:31:00.000Z",
  },
  {
    id: "notif-008",
    user_id: "user-member-2",
    type: "new_announcement",
    reference_id: "announcement-002",
    is_read: false,
    created_at: "2025-11-10T08:30:00.000Z",
  },
  // Senior member: a mention and an announcement.
  {
    id: "notif-009",
    user_id: "user-senior-1",
    type: "mention",
    reference_id: "comment-010",
    is_read: false,
    created_at: "2025-12-19T08:26:00.000Z",
  },
  {
    id: "notif-010",
    user_id: "user-senior-1",
    type: "new_announcement",
    reference_id: "announcement-003",
    is_read: true,
    created_at: "2025-10-15T07:45:00.000Z",
  },
  // Second teacher: a review notice.
  {
    id: "notif-011",
    user_id: "user-teacher-2",
    type: "log_submitted_for_review",
    reference_id: "log-015",
    is_read: false,
    created_at: "2025-12-06T12:31:00.000Z",
  },
  // Member-3: comment on own log plus a fresh announcement.
  {
    id: "notif-012",
    user_id: "user-member-3",
    type: "new_comment",
    reference_id: "comment-004",
    is_read: true,
    created_at: "2025-10-29T07:51:00.000Z",
  },
  {
    id: "notif-013",
    user_id: "user-member-3",
    type: "new_announcement",
    reference_id: "announcement-001",
    is_read: false,
    created_at: "2025-12-01T09:05:00.000Z",
  },
];
