// NSEW Phase 2 Frontend — mock announcement seed (Requirement 1.6; supports R6.2)
//
// Announcement is a UI-only extension entity (no Tech Stack 1.11 table). Includes
// PINNED and UNPINNED entries with varied created_at so the Dashboard ordering
// rule (pinned first, then by descending creation date within each group, R6.2)
// is exercised. `author_id` references an existing announcement-capable user
// (admin / teacher / senior_member). The ids here are referenced by
// new_announcement notifications in ./notifications.ts.

import type { Announcement } from "@/types";

export const announcements: Announcement[] = [
  {
    id: "announcement-001",
    content:
      "The winter retreat is confirmed for the final week of December. Sign-up sheets are posted outside the main hall; places are limited to twenty.",
    author_id: "user-admin",
    is_pinned: true,
    created_at: "2025-12-01T09:00:00.000Z",
  },
  {
    id: "announcement-002",
    content:
      "A reminder that the library's rare-text collection is available for supervised study on request. Speak with a teacher to arrange access.",
    author_id: "user-teacher-1",
    is_pinned: true,
    created_at: "2025-11-10T08:00:00.000Z",
  },
  {
    id: "announcement-003",
    content:
      "Evening practice will move to the east room while the main hall floor is being refinished. The schedule itself is unchanged.",
    author_id: "user-senior-1",
    is_pinned: false,
    created_at: "2025-10-15T07:30:00.000Z",
  },
  {
    id: "announcement-004",
    content:
      "New students joining this term are asked to read the Foundations volume before the first group session.",
    author_id: "user-teacher-2",
    is_pinned: false,
    created_at: "2025-09-20T10:00:00.000Z",
  },
];
