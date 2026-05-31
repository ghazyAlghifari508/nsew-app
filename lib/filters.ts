// NSEW Phase 2 Frontend — Filters Module
//
// Pure, deterministic, total filtering helpers for the Logs list page (R7) and the
// interactive Graph dashboard (R11, R12). These functions never read external state,
// never mutate their inputs, and always return a new array. They are the basis of
// Correctness Properties 8, 9, and 10.
//
// Semantics that must hold exactly (see requirements.md):
//  - "all" / "all types" on a dimension removes that constraint (R7.4–R7.6, R11.6–R11.7).
//  - An EMPTY `memberIds` array yields an EMPTY result (R12.7).
//  - The date range is INCLUSIVE of both endpoints (R12.4).
//  - An invalid date range (start > end) is rejected and not applied (R12.8).

import type { Log, LogType, VisibilityOption } from "@/types";
import { classifyGraphVisibility } from "@/lib/visibility";

// ---- Logs list filtering (R7) ----

/**
 * Active filter selections for the Logs_List_Page. Each dimension is either a
 * concrete value or the sentinel `"all"`, which removes that dimension's constraint.
 */
export interface LogListFilter {
  logType: LogType | "all";
  visibility: VisibilityOption | "all";
}

/**
 * Filter a list of logs by the AND of both dimensions (R7.4–R7.6).
 *
 * - `logType`: keep a log only when it matches, unless the filter is `"all"`.
 * - `visibility`: keep a log only when it matches, unless the filter is `"all"`.
 *
 * Selecting `"all"` on a dimension removes only that constraint, leaving the other
 * dimension's constraint intact. With both set to `"all"`, all logs pass through.
 */
export function filterLogs(logs: Log[], f: LogListFilter): Log[] {
  return logs.filter((log) => {
    if (f.logType !== "all" && log.log_type !== f.logType) {
      return false;
    }
    if (f.visibility !== "all" && log.visibility !== f.visibility) {
      return false;
    }
    return true;
  });
}

// ---- Graph node filtering (R11, R12) ----

/**
 * Active filter selections for the Graph_Page.
 *
 * - `logType`: a concrete Log_Type or `"all"` (no constraint) — R11.6.
 * - `graphVisibility`: the collapsed graph visibility (`"public"` | `"only_teacher"`)
 *   or `"all"` (no constraint) — R11.5, R11.7.
 * - `memberIds`: `"all"` (no constraint) or an explicit list of author ids; an EMPTY
 *   list yields an empty result (R12.3, R12.7).
 * - `dateRange`: `null` (no constraint) or an inclusive `[start, end]` window (R12.4).
 */
export interface GraphFilter {
  logType: LogType | "all";
  graphVisibility: "all" | "public" | "only_teacher";
  memberIds: string[] | "all";
  dateRange: { start: string; end: string } | null;
}

/**
 * Return true iff `start` is on or before `end` (R12.8). Both arguments are ISO date
 * strings; they are parsed to `Date` for an explicit, unambiguous comparison. If either
 * value is unparseable, the range is treated as invalid (returns false).
 */
export function isValidDateRange(start: string, end: string): boolean {
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  if (Number.isNaN(startTime) || Number.isNaN(endTime)) {
    return false;
  }
  return startTime <= endTime;
}

/**
 * Filter graph nodes by the AND of every active filter (R11.6–R11.7, R12.3–R12.4).
 *
 * Dimension semantics:
 * - `logType`: matches unless `"all"`.
 * - `graphVisibility`: compares `classifyGraphVisibility(log.visibility)` to the filter
 *   value unless `"all"` (R11.5).
 * - `memberIds`: `"all"` imposes no constraint; an array keeps logs whose `user_id` is in
 *   the array. An EMPTY array yields an EMPTY result (R12.7 — empty member selection means
 *   no nodes).
 * - `dateRange`: `null` imposes no constraint. A present range is applied (inclusive of
 *   both endpoints) ONLY when it is valid per `isValidDateRange`. A present-but-invalid
 *   range is ignored here (the date constraint is simply not applied); the page layer is
 *   responsible for rejecting invalid ranges and retaining the previously rendered nodes
 *   (R12.8). This keeps `filterGraphNodes` total and sensible for any input.
 */
export function filterGraphNodes(logs: Log[], f: GraphFilter): Log[] {
  // Empty member selection deterministically yields no nodes (R12.7).
  if (Array.isArray(f.memberIds) && f.memberIds.length === 0) {
    return [];
  }

  // The date range is only applied when present AND valid (R12.4, R12.8).
  const range =
    f.dateRange !== null && isValidDateRange(f.dateRange.start, f.dateRange.end)
      ? f.dateRange
      : null;
  const startTime = range !== null ? new Date(range.start).getTime() : 0;
  const endTime = range !== null ? new Date(range.end).getTime() : 0;

  return logs.filter((log) => {
    if (f.logType !== "all" && log.log_type !== f.logType) {
      return false;
    }
    if (
      f.graphVisibility !== "all" &&
      classifyGraphVisibility(log.visibility) !== f.graphVisibility
    ) {
      return false;
    }
    if (Array.isArray(f.memberIds) && !f.memberIds.includes(log.user_id)) {
      return false;
    }
    if (range !== null) {
      const logTime = new Date(log.log_date).getTime();
      // Inclusive of both endpoints (R12.4). An unparseable log_date never matches.
      if (Number.isNaN(logTime) || logTime < startTime || logTime > endTime) {
        return false;
      }
    }
    return true;
  });
}
