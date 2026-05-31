// NSEW Phase 2 Frontend — mock comment seed (Requirement 1.6; supports R6.6, R8.3)
//
// Comments spread across several logs with varied created_at so the Dashboard
// "active discussions" section (R6.6, ordered by most-recent comment) has a
// meaningful ordering to compute. Every log_id and user_id below references an
// existing entity in logs.ts / users.ts. Authors are non-read_only users.
// Each comment's created_at is later than its parent log's created_at.

import type { Comment } from "@/types";

export const comments: Comment[] = [
  {
    id: "comment-001",
    log_id: "log-001",
    user_id: "user-senior-1",
    content:
      "This matches my own experience. The settling rarely comes when I chase it directly.",
    created_at: "2025-09-26T08:15:00.000Z",
  },
  {
    id: "comment-002",
    log_id: "log-001",
    user_id: "user-teacher-1",
    content:
      "Well observed. Notice whether the stillness can survive a small interruption without being lost.",
    created_at: "2025-09-27T10:00:00.000Z",
  },
  {
    id: "comment-003",
    log_id: "log-003",
    user_id: "user-member-2",
    content:
      "The distinction between the operative and contemplative layers finally clicked reading this. Thank you.",
    created_at: "2025-10-13T09:30:00.000Z",
  },
  {
    id: "comment-004",
    log_id: "log-006",
    user_id: "user-intermediate-2",
    content:
      "I felt the same the first time. The hour stops being a number and becomes a texture.",
    created_at: "2025-10-29T07:50:00.000Z",
  },
  {
    id: "comment-005",
    log_id: "log-010",
    user_id: "user-senior-2",
    content:
      "A clean summary. It may help to add the reasoning the ancients gave for beginning the day at sunset.",
    created_at: "2025-11-16T12:20:00.000Z",
  },
  {
    id: "comment-006",
    log_id: "log-010",
    user_id: "user-member-3",
    content: "Bookmarking this. The orbital-speed ordering was new to me.",
    created_at: "2025-11-17T19:05:00.000Z",
  },
  {
    id: "comment-007",
    log_id: "log-011",
    user_id: "user-member-1",
    content:
      "It is reassuring to hear a teacher say this. The beginner's question is doing real work.",
    created_at: "2025-11-21T15:40:00.000Z",
  },
  {
    id: "comment-008",
    log_id: "log-013",
    user_id: "user-teacher-2",
    content:
      "Fixity and attention are not opposites. Keep the form steady and let the attention be the variable you tend.",
    created_at: "2025-12-01T11:10:00.000Z",
  },
  {
    id: "comment-009",
    log_id: "log-016",
    user_id: "user-teacher-1",
    content:
      "During illness, scale the practice down rather than abandoning it. A single conscious breath still counts.",
    created_at: "2025-12-12T09:00:00.000Z",
  },
  {
    id: "comment-010",
    log_id: "log-013",
    user_id: "user-senior-1",
    content:
      "Returning to add: the routine becomes hollow only when I forget why I began. Re-reading my first log helps.",
    created_at: "2025-12-19T08:25:00.000Z",
  },
];
