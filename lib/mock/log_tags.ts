// NSEW Phase 2 Frontend — mock log_tags join seed (Requirement 1.6; PRD 4.12)
//
// Links logs to tags for organization/filtering. Every log_id exists in logs.ts
// and every tag_id exists in tags.ts. A handful of logs carry one or two tags;
// some logs intentionally carry none.

import type { LogTag } from "@/types";

export const logTags: LogTag[] = [
  { log_id: "log-001", tag_id: "tag-meditation" },
  { log_id: "log-002", tag_id: "tag-ethics" },
  { log_id: "log-003", tag_id: "tag-alchemy" },
  { log_id: "log-003", tag_id: "tag-symbolism" },
  { log_id: "log-004", tag_id: "tag-dreamwork" },
  { log_id: "log-005", tag_id: "tag-ritual" },
  { log_id: "log-006", tag_id: "tag-ritual" },
  { log_id: "log-008", tag_id: "tag-meditation" },
  { log_id: "log-010", tag_id: "tag-cosmology" },
  { log_id: "log-010", tag_id: "tag-symbolism" },
  { log_id: "log-012", tag_id: "tag-meditation" },
  { log_id: "log-015", tag_id: "tag-alchemy" },
  { log_id: "log-016", tag_id: "tag-foundations" },
  { log_id: "log-017", tag_id: "tag-foundations" },
];
