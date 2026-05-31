"use client";

// NSEW Phase 2 Frontend — GraphView (task 17.1 base; task 17.2 review controls)
//
// The interactive client island for the Graph_Page (R11, R12). It owns the
// `GraphFilter` state, renders the base filters (Log_Type + visibility) for
// everyone, and — for Teachers/Admins only — the review controls cluster
// (member multi-select, inclusive date-range picker, export-to-PDF). It applies
// the full filter through the pure `filterGraphNodes` helper, maps the result to
// graph nodes via `logsToGraphNodes`, and hosts the lazily-loaded Recharts chart.
//
// ── Task 17.2: Teacher/Admin review controls (R12) ───────────────────────────
// The ENTIRE review cluster is gated behind `hasGraphReviewControls(activeRole)`
// (R12.6): senior_member / intermediate_member / member / read_only never see
// the member select, the date picker, or the export button. The base Log_Type +
// visibility filters from task 17.1 remain available to everyone.
//
//   • Member selection (R12.1, R12.3): defaults to ALL members. The selectable
//     members are the DISTINCT AUTHORS present in the log data (the only people
//     whose logs can appear on the graph) — documented choice. Selecting members
//     narrows `GraphFilter.memberIds` to those author ids; `filterGraphNodes`
//     then keeps only their logs. An EMPTY selection yields `[]` → Empty_State
//     (R12.7).
//   • Date range (R12.2, R12.4): defaults to the full min..max of available log
//     dates. The applied range is inclusive of both endpoints. An invalid range
//     (start > end, or an unparseable/empty value) is REJECTED via
//     `isValidDateRange`: an inline message is shown and the previously rendered
//     nodes are retained (the applied `dateRange` is left untouched) (R12.8).
//   • Export-to-PDF (R12.5, R12.9): an enabled button whose handler performs no
//     file export and leaves the graph unchanged (a no-op stub that only shows a
//     gentle toast).
//
// Because the review constraints (member + date) must NOT apply to non-review
// roles, the filter actually passed to `filterGraphNodes` is an "effective"
// filter that forces `memberIds: "all"` and `dateRange: null` whenever the
// review controls are hidden. This keeps the base filters working for everyone
// (R11) regardless of any prior review-state values (e.g. after an Admin exits a
// role preview).
//
// States (R11.8, R11.9, R12.7):
//   • A brief hydration phase shows the Loading_Skeleton and NOT the Empty_State.
//   • Once loading is done, an empty filtered result (including an empty member
//     selection) shows the Empty_State and no nodes.
//
// Navigation (R11.3, R11.10): a node click pushes `/logs/[id]`. If navigation
// throws, an inline error is shown, the page stays put, and the nodes are
// retained.
//
// No `any` is used (Requirement 1.8).

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Network } from "lucide-react";
import { toast } from "sonner";

import type { Log, LogType } from "@/types";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";
import { hasGraphReviewControls } from "@/lib/permissions";
import {
  filterGraphNodes,
  isValidDateRange,
  type GraphFilter,
} from "@/lib/filters";
import { greetingName, logsToGraphNodes } from "@/lib/derivations";

import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GraphReviewControls,
  type MemberOption,
} from "./GraphReviewControls";

// Lazy-load the Recharts chart with SSR disabled: Recharts needs the browser, so
// it must not render on the server (design.md "Graph Approach"). A skeleton
// stands in while the chunk loads.
const GraphChart = dynamic(
  () => import("./GraphChart").then((m) => m.GraphChart),
  {
    ssr: false,
    loading: () => <LoadingSkeleton variant="detail" rows={4} />,
  },
);

/** Log_Type filter option values: "all types" plus the four Log_Types (R11.4). */
const LOG_TYPE_OPTIONS: ReadonlyArray<{ value: LogType | "all"; label: string }> =
  [
    { value: "all", label: "All types" },
    { value: "experience", label: "Experience" },
    { value: "insight", label: "Insight" },
    { value: "knowledge", label: "Knowledge" },
    { value: "question", label: "Question" },
  ];

/** Visibility filter option values: "all" plus public / only teacher (R11.5). */
const VISIBILITY_OPTIONS: ReadonlyArray<{
  value: GraphFilter["graphVisibility"];
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "public", label: "Public" },
  { value: "only_teacher", label: "Only teacher" },
];

/** The full available date window (min/max `log_date`) across the given logs. */
interface DateBounds {
  minDate: string;
  maxDate: string;
}

/**
 * Compute the inclusive min/max `log_date` over all logs (R12.2 default range).
 * Returns empty strings when there are no parseable dates, in which case the
 * date inputs simply have no default bounds.
 */
function computeDateBounds(logs: Log[]): DateBounds {
  let min: string | null = null;
  let max: string | null = null;
  for (const log of logs) {
    const time = new Date(log.log_date).getTime();
    if (Number.isNaN(time)) {
      continue;
    }
    if (min === null || time < new Date(min).getTime()) {
      min = log.log_date;
    }
    if (max === null || time > new Date(max).getTime()) {
      max = log.log_date;
    }
  }
  return { minDate: min ?? "", maxDate: max ?? "" };
}

/**
 * The inline validation message for a (start, end) draft pair, or null when the
 * range is valid (R12.8). Distinguishes the start-after-end case from an
 * empty/unparseable value so the message is accurate.
 */
function dateRangeError(start: string, end: string): string | null {
  if (isValidDateRange(start, end)) {
    return null;
  }
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();
  if (!Number.isNaN(startTime) && !Number.isNaN(endTime)) {
    return "The start date must be on or before the end date.";
  }
  return "Enter a valid start and end date.";
}

export function GraphView() {
  const router = useRouter();
  const { state } = useStore();
  const { activeRole } = useSession();

  // Whether the Teacher/Admin review cluster is shown. Gates member select, date
  // picker, and export all at once (R12.6).
  const showReviewControls =
    activeRole !== null && hasGraphReviewControls(activeRole);

  // A short hydration phase so the Loading_Skeleton is demonstrable and the
  // Empty_State is suppressed while loading (R11.8). The store is client-only,
  // so we render a skeleton on the server and the first client paint, then
  // reveal the chart after mount (matches the LogsList/LogDetail pattern). See
  // design.md "Rendering Strategy".
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  // The base graph visualizes all log data points from the store (R11.1). The
  // member/date controls narrow this set via `memberIds` / `dateRange`.
  const allLogs = state.logs;

  // Full available date window — used for the date inputs' default values and
  // their min/max hints (R12.2).
  const dateBounds = useMemo(() => computeDateBounds(allLogs), [allLogs]);

  // Selectable members for the review multi-select: the DISTINCT AUTHORS present
  // in the log data (documented choice — only authors with logs can appear on
  // the graph), labelled by display name (falling back to username), sorted for
  // a stable list (R12.1).
  const memberOptions = useMemo<MemberOption[]>(() => {
    const seen = new Set<string>();
    const options: MemberOption[] = [];
    for (const log of allLogs) {
      if (seen.has(log.user_id)) {
        continue;
      }
      seen.add(log.user_id);
      const author = state.users.find((u) => u.id === log.user_id);
      options.push({
        id: log.user_id,
        label: author !== undefined ? greetingName(author) : log.user_id,
      });
    }
    return options.sort((a, b) => a.label.localeCompare(b.label));
  }, [allLogs, state.users]);

  // GraphFilter state. Base filters (logType/graphVisibility) apply to everyone;
  // memberIds/dateRange are the review constraints. dateRange defaults to the
  // full available window so Teachers/Admins start seeing every log (R12.2).
  const [filter, setFilter] = useState<GraphFilter>(() => {
    const { minDate, maxDate } = computeDateBounds(state.logs);
    return {
      logType: "all",
      graphVisibility: "all",
      memberIds: "all",
      dateRange:
        minDate !== "" && maxDate !== ""
          ? { start: minDate, end: maxDate }
          : null,
    };
  });

  // Draft date inputs (what the user has typed). Kept separate from the APPLIED
  // `filter.dateRange` so an invalid draft can be shown inline without clobbering
  // the previously rendered nodes (R12.8).
  const [draftStart, setDraftStart] = useState(() => computeDateBounds(state.logs).minDate);
  const [draftEnd, setDraftEnd] = useState(() => computeDateBounds(state.logs).maxDate);
  const [dateError, setDateError] = useState<string | null>(null);

  // Inline navigation error (R11.10). Holds a message when a node-click
  // navigation fails; the graph and nodes are retained regardless.
  const [navError, setNavError] = useState<string | null>(null);

  // The filter actually applied. When the review controls are hidden, the review
  // constraints are neutralised (no member/date narrowing) so the base filters
  // keep working for every role (R11, R12.6).
  const effectiveFilter = useMemo<GraphFilter>(() => {
    if (showReviewControls) {
      return filter;
    }
    return { ...filter, memberIds: "all", dateRange: null };
  }, [filter, showReviewControls]);

  // Apply the full GraphFilter, then map matching logs → graph nodes (R11.6,
  // R11.7, R12.3, R12.4, R11.1, R11.2). Recomputes only when logs/filter change.
  const nodes = useMemo(
    () => logsToGraphNodes(filterGraphNodes(allLogs, effectiveFilter)),
    [allLogs, effectiveFilter],
  );

  function handleLogTypeChange(value: string) {
    setFilter((prev) => ({ ...prev, logType: value as LogType | "all" }));
  }

  function handleVisibilityChange(value: string) {
    setFilter((prev) => ({
      ...prev,
      graphVisibility: value as GraphFilter["graphVisibility"],
    }));
  }

  // Member selection change (R12.3): "all" or an explicit (possibly empty) list.
  function handleMemberSelectionChange(next: string[] | "all") {
    setFilter((prev) => ({ ...prev, memberIds: next }));
  }

  // Validate a draft date pair and, only when valid, apply it as the inclusive
  // range (R12.4). An invalid pair shows an inline message and leaves the applied
  // range — and therefore the rendered nodes — unchanged (R12.8).
  function applyDateDraft(nextStart: string, nextEnd: string) {
    setDraftStart(nextStart);
    setDraftEnd(nextEnd);
    const error = dateRangeError(nextStart, nextEnd);
    if (error === null) {
      setDateError(null);
      setFilter((prev) => ({
        ...prev,
        dateRange: { start: nextStart, end: nextEnd },
      }));
    } else {
      setDateError(error);
    }
  }

  function handleDateStartChange(value: string) {
    applyDateDraft(value, draftEnd);
  }

  function handleDateEndChange(value: string) {
    applyDateDraft(draftStart, value);
  }

  // Export-to-PDF (R12.9): no file export, view unchanged. Only gentle feedback.
  function handleExport() {
    toast("Export to PDF isn't available in this build.");
  }

  // Node click → navigate to the log detail page (R11.3). Wrapped in try/catch
  // so a navigation failure surfaces inline and leaves the graph intact (R11.10).
  function handleNodeClick(logId: string) {
    try {
      setNavError(null);
      router.push(`/logs/${logId}`);
    } catch {
      setNavError(
        "We couldn't open that log. Please try again — the graph is unchanged.",
      );
    }
  }

  return (
    <div className="space-y-4">
      {/* Control bar: base filters for everyone; the Teacher/Admin review cluster
          (member select, date range, export) renders in the reviewControlsSlot
          below, gated by hasGraphReviewControls (R12.6). */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="space-y-1.5">
          <label
            htmlFor="graph-log-type"
            className="text-xs font-medium text-muted-foreground"
          >
            Log type
          </label>
          <Select value={filter.logType} onValueChange={handleLogTypeChange}>
            <SelectTrigger id="graph-log-type" className="w-full sm:w-44">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              {LOG_TYPE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="graph-visibility"
            className="text-xs font-medium text-muted-foreground"
          >
            Visibility
          </label>
          <Select
            value={filter.graphVisibility}
            onValueChange={handleVisibilityChange}
          >
            <SelectTrigger id="graph-visibility" className="w-full sm:w-44">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              {VISIBILITY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* reviewControlsSlot (task 17.2): member multi-select + date range +
            export-to-PDF button, gated by hasGraphReviewControls (R12.6). */}
        {showReviewControls ? (
          <GraphReviewControls
            memberOptions={memberOptions}
            selectedMemberIds={filter.memberIds}
            onMemberSelectionChange={handleMemberSelectionChange}
            dateStart={draftStart}
            dateEnd={draftEnd}
            minDate={dateBounds.minDate}
            maxDate={dateBounds.maxDate}
            onDateStartChange={handleDateStartChange}
            onDateEndChange={handleDateEndChange}
            dateError={dateError}
            onExport={handleExport}
          />
        ) : null}
      </div>

      {navError !== null ? (
        <p
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {navError}
        </p>
      ) : null}

      <Card>
        <CardContent className="p-4">
          {!hydrated ? (
            // Brief hydration phase: skeleton only, never the empty state (R11.8).
            <LoadingSkeleton variant="detail" rows={4} />
          ) : nodes.length === 0 ? (
            // Loading done and nothing matches the active filters, including an
            // empty member selection (R11.9, R12.7).
            <EmptyState
              icon={Network}
              title="No logs match these filters"
              message="Try adjusting the log type, visibility, members, or date range to see nodes on the graph."
            />
          ) : (
            <GraphChart nodes={nodes} onNodeClick={handleNodeClick} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
