// NSEW Phase 2 Frontend — mock log seed (Requirement 1.6; graph needs 15–20, R11.1)
//
// 18 logs spanning ALL FOUR Log_Types (experience, insight, knowledge, question)
// and ALL FIVE visibilities (teacher_only, teacher_senior, teacher_intermediate,
// teacher_senior_intermediate, public). log_date ranges 2025-09-25 .. 2025-12-18
// (graph X axis + date-range filters), authors vary across member-tier users,
// some entries are anonymous, and two are drafts (rest submitted).
//
// Anonymity is only applied to senior/intermediate/member authors (teachers may
// not post anonymously per R9.6), keeping the seed consistent with the rules.
// Several SUBMITTED public logs are authored by members OTHER than user-member-1
// so the Dashboard "recent public logs" section (R6.5) has content.

import type { Log } from "@/types";

export const logs: Log[] = [
  {
    id: "log-001",
    user_id: "user-member-1",
    log_type: "experience",
    description:
      "During this morning's sitting I held attention on the breath for the full session without the usual drift. The stillness that followed felt less like effort and more like something settling on its own.",
    log_date: "2025-09-25",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-09-25T07:30:00.000Z",
    status: "submitted",
  },
  {
    id: "log-002",
    user_id: "user-member-2",
    log_type: "insight",
    description:
      "I keep returning to the idea that patience is not waiting but a form of attention. When I stop measuring progress the practice deepens.",
    log_date: "2025-10-05",
    visibility: "teacher_only",
    is_anonymous: false,
    created_at: "2025-10-05T18:10:00.000Z",
    status: "submitted",
  },
  {
    id: "log-003",
    user_id: "user-senior-1",
    log_type: "knowledge",
    description:
      "Notes on the threefold reading of the emerald tablet: literal, operative, and contemplative. The operative layer only opens once the literal is held lightly.",
    log_date: "2025-10-12",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-10-12T11:45:00.000Z",
    status: "submitted",
  },
  {
    id: "log-004",
    user_id: "user-intermediate-1",
    log_type: "question",
    description:
      "When a recurring image appears in dreamwork, how do we tell a genuine symbol from the mind simply repeating yesterday's impressions?",
    log_date: "2025-10-18",
    visibility: "teacher_senior",
    is_anonymous: true,
    created_at: "2025-10-18T22:05:00.000Z",
    status: "submitted",
  },
  {
    id: "log-005",
    user_id: "user-teacher-1",
    log_type: "knowledge",
    description:
      "A short orientation on the four temperaments as they relate to ritual posture. Each temperament steadies through a different point of contact with the ground.",
    log_date: "2025-10-22",
    visibility: "teacher_senior_intermediate",
    is_anonymous: false,
    created_at: "2025-10-22T09:20:00.000Z",
    status: "submitted",
  },
  {
    id: "log-006",
    user_id: "user-member-3",
    log_type: "experience",
    description:
      "First time keeping a candle vigil through the turning of the hour. The flame became a clock I could feel rather than read.",
    log_date: "2025-10-28",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-10-28T20:40:00.000Z",
    status: "submitted",
  },
  {
    id: "log-007",
    user_id: "user-senior-2",
    log_type: "insight",
    description:
      "The student's resistance is often the exact shape of the lesson. I noticed mine today and chose to study it instead of pushing through.",
    log_date: "2025-11-02",
    visibility: "teacher_senior",
    is_anonymous: false,
    created_at: "2025-11-02T16:15:00.000Z",
    status: "submitted",
  },
  {
    id: "log-008",
    user_id: "user-member-1",
    log_type: "question",
    description:
      "Is it appropriate to keep a written record of contemplative experiences, or does the act of recording subtly distort what is being observed?",
    log_date: "2025-11-08",
    visibility: "teacher_only",
    is_anonymous: false,
    created_at: "2025-11-08T13:00:00.000Z",
    status: "submitted",
  },
  {
    id: "log-009",
    user_id: "user-intermediate-2",
    log_type: "experience",
    description:
      "Walked the labyrinth at dusk. On the return path the questions I carried in had quietly rearranged themselves into a single one.",
    log_date: "2025-11-12",
    visibility: "teacher_intermediate",
    is_anonymous: true,
    created_at: "2025-11-12T19:25:00.000Z",
    status: "submitted",
  },
  {
    id: "log-010",
    user_id: "user-member-2",
    log_type: "knowledge",
    description:
      "Summary of the correspondences between the seven classical planets and the days of the week, with a note on how the ordering follows the descending scale of orbital speed.",
    log_date: "2025-11-15",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-11-15T10:05:00.000Z",
    status: "submitted",
  },
  {
    id: "log-011",
    user_id: "user-teacher-2",
    log_type: "insight",
    description:
      "Teaching reveals the gaps in one's own understanding faster than study ever could. Today a beginner's question undid an assumption I had carried for years.",
    log_date: "2025-11-20",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-11-20T14:50:00.000Z",
    status: "submitted",
  },
  {
    id: "log-012",
    user_id: "user-senior-1",
    log_type: "experience",
    description:
      "Sat with the silence before dawn for three consecutive mornings. By the third the boundary between waiting and listening had thinned considerably.",
    log_date: "2025-11-24",
    visibility: "teacher_senior_intermediate",
    is_anonymous: false,
    created_at: "2025-11-24T06:35:00.000Z",
    status: "submitted",
  },
  {
    id: "log-013",
    user_id: "user-member-3",
    log_type: "question",
    description:
      "How should a beginner balance the discipline of a fixed daily practice against the risk of it becoming mere routine emptied of attention?",
    log_date: "2025-11-28",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-11-28T21:10:00.000Z",
    status: "submitted",
  },
  {
    id: "log-014",
    user_id: "user-intermediate-1",
    log_type: "insight",
    description:
      "Draft thoughts on humility as a working tool rather than a virtue to display. Needs more sitting with before I share it.",
    log_date: "2025-12-02",
    visibility: "teacher_senior",
    is_anonymous: false,
    created_at: "2025-12-02T17:40:00.000Z",
    status: "draft",
  },
  {
    id: "log-015",
    user_id: "user-member-1",
    log_type: "knowledge",
    description:
      "Working notes on the stages of the alchemical opus and the caution that the nigredo cannot be rushed or skipped without the later stages collapsing.",
    log_date: "2025-12-06",
    visibility: "teacher_only",
    is_anonymous: true,
    created_at: "2025-12-06T12:30:00.000Z",
    status: "submitted",
  },
  {
    id: "log-016",
    user_id: "user-senior-2",
    log_type: "question",
    description:
      "What is the school's guidance on practicing during periods of illness, when the body's noise makes inner quiet difficult to find?",
    log_date: "2025-12-10",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-12-10T08:55:00.000Z",
    status: "submitted",
  },
  {
    id: "log-017",
    user_id: "user-member-2",
    log_type: "experience",
    description:
      "Tried the evening review practice for the first week. Recalling the day backwards loosened my grip on the parts I would rather forget.",
    log_date: "2025-12-14",
    visibility: "teacher_intermediate",
    is_anonymous: false,
    created_at: "2025-12-14T23:15:00.000Z",
    status: "submitted",
  },
  {
    id: "log-018",
    user_id: "user-member-3",
    log_type: "insight",
    description:
      "A half-formed thought I am still testing: that attention given freely returns as clarity, while attention demanded returns as fatigue.",
    log_date: "2025-12-18",
    visibility: "public",
    is_anonymous: false,
    created_at: "2025-12-18T15:00:00.000Z",
    status: "draft",
  },
];
