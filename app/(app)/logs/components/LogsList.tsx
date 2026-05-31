"use client";

// NSEW Phase 2 Frontend — Logs list island (task 15.1)
//
// The interactive `"use client"` island for the Logs_List_Page (Requirement 7).
// `page.tsx` is a Server Component that composes this island; all client state
// (the in-session store, the two filter selections, the hydration gate, and the
// navigation-error banner) lives here.
//
// Behaviour mapped to Requirement 7:
//   • R7.1  — On load, render the CURRENT user's logs with no filters applied
//             (both Selects default to "all"). Source: `useCurrentUserLogs()`.
//   • R7.2  — Log_Type filter: a FIXED option set — "All" plus the four
//             Log_Types (experience / insight / knowledge / question).
//   • R7.3  — Visibility filter: "All" plus the DISTINCT visibilities actually
//             present among the user's logs, via `logsListVisibilityOptions()`.
//   • R7.4–R7.6 — Filtering is the AND of both dimensions via `filterLogs`;
//             selecting "All" removes that dimension's constraint.
//   • R7.7  — Selecting a log navigates to `/logs/[id]`.
//   • R7.8  — If navigation throws, surface an inline error, REMAIN on the page,
//             and retain the currently displayed list (programmatic navigation
//             is used precisely so a thrown failure can be caught — see
//             `navigateToLog`).
//   • R7.9  — Show a Loading_Skeleton during the brief client hydration phase.
//   • R7.10 / R20.3 — Show a friendly Empty_State (with a suggested next action)
//             when no logs match the active filters.
//
// Layout (Anti AI Slop, R21): a single list-forward ShadCN Table — NOT a generic
// 3-column card grid. lucide icons only; one consistent badge system; no heavy
// shadow or decorative gradient. No `any` is used (R1.8).

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, FileText, ScrollText, SearchX } from "lucide-react";

import type { LogType, VisibilityOption } from "@/types";
import { filterLogs, type LogListFilter } from "@/lib/filters";
import { logsListVisibilityOptions } from "@/lib/derivations";
import { useCurrentUserLogs } from "@/lib/store/selectors";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

// --- Fixed Log_Type filter options (R7.2) -----------------------------------
// "All" plus the four Log_Types, in a fixed order independent of the data.
const LOG_TYPE_OPTIONS: readonly { value: LogType | "all"; label: string }[] = [
  { value: "all", label: "All types" },
  { value: "experience", label: "Experience" },
  { value: "insight", label: "Insight" },
  { value: "knowledge", label: "Knowledge" },
  { value: "question", label: "Question" },
];

// Readable labels for each Log_Type (used in the table cell badge).
const LOG_TYPE_LABELS: Record<LogType, string> = {
  experience: "Experience",
  insight: "Insight",
  knowledge: "Knowledge",
  question: "Question",
};

// Readable labels for each stored visibility value. The role-contextual labels
// in `/lib/visibility.ts` are for the authoring control; here we want short,
// neutral labels for a filter/column, so they are defined locally.
const VISIBILITY_LABELS: Record<VisibilityOption, string> = {
  teacher_only: "Teacher only",
  teacher_senior: "Teacher + Senior",
  teacher_intermediate: "Teacher + Intermediate",
  teacher_senior_intermediate: "Teacher + Senior + Intermediate",
  public: "Public",
};

/** Label for a visibility filter option, including the "all" sentinel. */
function visibilityOptionLabel(value: VisibilityOption | "all"): string {
  return value === "all" ? "All visibilities" : VISIBILITY_LABELS[value];
}

// Stable, locale-explicit date formatter. Only invoked after the hydration gate
// opens (client-only), so there is no server/client formatting mismatch.
const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function formatLogDate(iso: string): string {
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? iso : DATE_FORMATTER.format(time);
}

/** Inline message shown when navigation to a log detail page fails (R7.8). */
const NAV_ERROR_MESSAGE =
  "We couldn't open that log. Please try selecting it again.";

export function LogsList() {
  const router = useRouter();

  // The current user's logs, in store order, before any UI filter (R7.1).
  const logs = useCurrentUserLogs();

  // Two independent filter dimensions; both start at "all" so the initial view
  // applies no filters (R7.1, R7.6).
  const [logType, setLogType] = useState<LogType | "all">("all");
  const [visibility, setVisibility] = useState<VisibilityOption | "all">("all");

  // Inline navigation-failure banner state (R7.8). Held separately from the list
  // so a failed navigation never clears the rendered logs.
  const [navError, setNavError] = useState<string | null>(null);

  // Hydration gate (R7.9): the store is client-only, so we render a skeleton on
  // the server and the first client paint, then reveal the list after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Visibility filter options: "All" + the distinct visibilities present among
  // the user's logs (R7.3). Built from the full list (not the filtered subset)
  // so the option set is stable regardless of the active Log_Type filter.
  const visibilityOptions = useMemo(
    () => logsListVisibilityOptions(logs),
    [logs],
  );

  // Composite AND filter (R7.4–R7.6). The filter object is built inside the
  // memo so its dependencies are exactly the primitive selections it reads.
  const filteredLogs = useMemo(() => {
    const activeFilter: LogListFilter = { logType, visibility };
    return filterLogs(logs, activeFilter);
  }, [logs, logType, visibility]);

  // Programmatic navigation so a thrown failure is catchable (R7.7, R7.8). On
  // failure we set an inline message and return early, remaining on the page
  // with the current list intact.
  const navigateToLog = useCallback(
    (id: string) => {
      setNavError(null);
      try {
        router.push(`/logs/${id}`);
      } catch {
        setNavError(NAV_ERROR_MESSAGE);
      }
    },
    [router],
  );

  // During the brief hydration phase, mirror the list layout with a skeleton.
  if (!mounted) {
    return <LoadingSkeleton variant="list" rows={6} />;
  }

  const hasAnyLogs = logs.length > 0;
  const hasResults = filteredLogs.length > 0;

  return (
    <div className="space-y-4">
      {/* Filters (R7.2, R7.3) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <span
            id="log-type-filter-label"
            className="text-xs font-medium text-muted-foreground"
          >
            Type
          </span>
          <Select
            value={logType}
            onValueChange={(value) => setLogType(value as LogType | "all")}
          >
            <SelectTrigger
              aria-labelledby="log-type-filter-label"
              className="w-full sm:w-52"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LOG_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span
            id="visibility-filter-label"
            className="text-xs font-medium text-muted-foreground"
          >
            Visibility
          </span>
          <Select
            value={visibility}
            onValueChange={(value) =>
              setVisibility(value as VisibilityOption | "all")
            }
          >
            <SelectTrigger
              aria-labelledby="visibility-filter-label"
              className="w-full sm:w-64"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {visibilityOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {visibilityOptionLabel(option)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Navigation-failure banner (R7.8): the list below is retained. */}
      {navError !== null ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
          <span>{navError}</span>
        </div>
      ) : null}

      {/* Results (R7.10 / R20.3 empty states, else the list-forward table) */}
      {!hasResults ? (
        hasAnyLogs ? (
          <EmptyState
            icon={SearchX}
            title="No logs match these filters"
            message="Try a different type or visibility, or clear the filters to see all of your logs."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLogType("all");
                  setVisibility("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ScrollText}
            title="You haven't recorded any logs yet"
            message="Your experiences, insights, knowledge, and questions will appear here once you create your first log."
          />
        )
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Type</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead className="w-56">Visibility</TableHead>
                <TableHead className="w-32 text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow
                  key={log.id}
                  role="link"
                  tabIndex={0}
                  aria-label={`Open ${LOG_TYPE_LABELS[log.log_type]} log from ${formatLogDate(log.log_date)}`}
                  className="cursor-pointer"
                  onClick={() => navigateToLog(log.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      navigateToLog(log.id);
                    }
                  }}
                >
                  <TableCell>
                    <Badge variant="secondary" className="gap-1 font-normal">
                      <FileText className="h-3 w-3" aria-hidden />
                      {LOG_TYPE_LABELS[log.log_type]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="line-clamp-2 max-w-prose text-sm text-foreground">
                      {log.description}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal">
                      {VISIBILITY_LABELS[log.visibility]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {formatLogDate(log.log_date)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
