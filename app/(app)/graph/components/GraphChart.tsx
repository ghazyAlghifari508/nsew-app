"use client";

// NSEW Phase 2 Frontend — GraphChart (task 17.1)
//
// The Recharts `ScatterChart` island for the Graph_Page (R11.1, R11.2). It is
// loaded by `GraphView` via `next/dynamic({ ssr: false })` because Recharts
// depends on browser layout/measurement and must not run on the server
// (design.md "Graph Approach"; AGENTS.md performance — lazy-load heavy client
// components).
//
// Encoding (intentional axes, NOT decorative scatter — R21):
//   • X = log_date          → a numeric time axis (timestamp), read as a timeline.
//   • Y = log_type band      → four fixed horizontal bands, one per Log_Type.
//   • color = log_type       → the limited Anti AI Slop palette (chart-1..chart-4),
//                              never a per-status rainbow (R21.3).
// One node is rendered per filtered log (R11.2); a node click navigates to
// `/logs/[id]` for that log (R11.3) via the `onNodeClick` callback.
//
// No `any` is used (Requirement 1.8). Recharts' point `onClick` data is typed as
// `ScatterPointItem`; its `payload` (typed `any` upstream) is read into an
// `unknown` and narrowed by a type guard before use, so no `any` leaks here.

import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
  type ScatterPointItem,
} from "recharts";
import type { LogType } from "@/types";
import type { GraphNode } from "@/lib/derivations";

export interface GraphChartProps {
  /** One graph node per filtered log (R11.2). */
  nodes: GraphNode[];
  /** Invoked with a log id when its node is clicked (R11.3). */
  onNodeClick: (logId: string) => void;
}

/**
 * Per-Log_Type presentation: a human label, a fixed Y band, and a color drawn
 * from the limited palette CSS variables (R21.3). Using `hsl(var(--chart-n))`
 * keeps the colors theme-aware (they adapt in dark mode) while staying on the
 * disciplined palette. Crimson (`--destructive`) is intentionally NOT used — it
 * is reserved for destructive intent.
 */
const TYPE_META: Record<LogType, { label: string; band: number; color: string }> = {
  experience: { label: "Experience", band: 3, color: "hsl(var(--chart-1))" },
  insight: { label: "Insight", band: 2, color: "hsl(var(--chart-2))" },
  knowledge: { label: "Knowledge", band: 1, color: "hsl(var(--chart-3))" },
  question: { label: "Question", band: 0, color: "hsl(var(--chart-4))" },
};

/** Render order (also the Y axis band order, top → bottom). */
const LOG_TYPES: readonly LogType[] = [
  "experience",
  "insight",
  "knowledge",
  "question",
];

/** Reverse lookup band → label, for the Y axis tick formatter. */
const BAND_LABELS: Record<number, string> = Object.fromEntries(
  LOG_TYPES.map((t) => [TYPE_META[t].band, TYPE_META[t].label]),
);

/** A single plotted point: a `GraphNode` plus the numeric X/Y the chart needs. */
interface GraphChartDatum {
  id: string;
  log_type: LogType;
  log_date: string;
  /** X position: `log_date` as a millisecond timestamp. */
  x: number;
  /** Y position: the Log_Type band. */
  y: number;
}

/** Format an X-axis timestamp tick as a short, readable date. */
function formatDateTick(value: number): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Format a Y-axis band tick back to its Log_Type label. */
function formatBandTick(value: number): string {
  return BAND_LABELS[value] ?? "";
}

/** Narrow an unknown Recharts payload to our datum shape (avoids `any`). */
function isGraphChartDatum(value: unknown): value is GraphChartDatum {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof (value as { id: unknown }).id === "string"
  );
}

/**
 * Minimal tooltip props. Recharts injects `active`/`payload` at runtime via
 * `cloneElement` when this element is passed to `Tooltip`'s `content` prop, so
 * we only need to describe the fields we read. Each payload entry's `.payload`
 * is the original datum, typed `unknown` here and narrowed before use.
 */
interface GraphTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
}

/** A restrained, on-palette tooltip showing the log's type and date. */
function GraphTooltip({ active, payload }: GraphTooltipProps) {
  if (active !== true || payload === undefined || payload.length === 0) {
    return null;
  }
  const datum = payload[0]?.payload;
  if (!isGraphChartDatum(datum)) {
    return null;
  }
  const fullDate = new Date(datum.x);
  const dateLabel = Number.isNaN(fullDate.getTime())
    ? datum.log_date
    : fullDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-popover-foreground shadow-sm">
      <p className="text-sm font-medium">{TYPE_META[datum.log_type].label}</p>
      <p className="text-xs text-muted-foreground">{dateLabel}</p>
      <p className="mt-1 text-xs text-muted-foreground">Click to open log</p>
    </div>
  );
}

export function GraphChart({ nodes, onNodeClick }: GraphChartProps) {
  // Build one series per Log_Type so each gets a distinct palette color and a
  // labeled legend entry (clearer encoding than per-point cells).
  const series = LOG_TYPES.map((type) => {
    const data: GraphChartDatum[] = nodes
      .filter((node) => node.log_type === type)
      .map((node) => ({
        id: node.id,
        log_type: node.log_type,
        log_date: node.log_date,
        x: new Date(node.log_date).getTime(),
        y: TYPE_META[type].band,
      }));
    return { type, meta: TYPE_META[type], data };
  });

  // Typed click wrapper: Recharts passes the point as `ScatterPointItem`; read
  // its `payload` into `unknown`, narrow it, then navigate (R11.3).
  function handlePointClick(point: ScatterPointItem) {
    const datum: unknown = point.payload;
    if (isGraphChartDatum(datum)) {
      onNodeClick(datum.id);
    }
  }

  return (
    <ResponsiveContainer width="100%" height={420}>
      <ScatterChart margin={{ top: 16, right: 24, bottom: 16, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          type="number"
          dataKey="x"
          name="Date"
          domain={["dataMin", "dataMax"]}
          tickFormatter={formatDateTick}
          tick={{ fontSize: 12 }}
          stroke="hsl(var(--muted-foreground))"
        />
        <YAxis
          type="number"
          dataKey="y"
          name="Type"
          domain={[-0.5, 3.5]}
          ticks={[0, 1, 2, 3]}
          tickFormatter={formatBandTick}
          tick={{ fontSize: 12 }}
          width={92}
          stroke="hsl(var(--muted-foreground))"
        />
        {/* Uniform node size; ZAxis keeps points a constant, legible radius. */}
        <ZAxis type="number" range={[70, 70]} />
        <Tooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={<GraphTooltip />}
        />
        <Legend />
        {series.map((s) => (
          <Scatter
            key={s.type}
            name={s.meta.label}
            data={s.data}
            fill={s.meta.color}
            className="cursor-pointer"
            onClick={handlePointClick}
          />
        ))}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
