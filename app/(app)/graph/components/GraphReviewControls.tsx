"use client";

// NSEW Phase 2 Frontend — GraphReviewControls (task 17.2, Requirement 12)
//
// The Teacher/Admin-only review cluster for the Graph_Page: a member
// multi-select, an inclusive date-range picker, and an enabled export-to-PDF
// button. This component is PRESENTATIONAL — it owns no filtering logic and no
// store access. `GraphView` decides whether to render it (gating the entire
// cluster via `hasGraphReviewControls(activeRole)`, R12.6) and supplies the
// member options, the current selection, the draft date values, the inline
// date error, and the change/export callbacks.
//
// Member multi-select (R12.1, R12.3):
//   • A "All members" checkbox toggles the whole set.
//   • Each member is an independent checkbox.
//   • Selecting/deselecting is reported up via `onMemberSelectionChange`, which
//     receives either the `"all"` sentinel (every member) or an explicit string[]
//     of author ids (possibly empty → which the page turns into an Empty_State,
//     R12.7). The dropdown stays open across toggles (onSelect preventDefault) so
//     several members can be chosen in one pass.
//
// Date range (R12.2, R12.4, R12.8):
//   • Two native <input type="date"> controls (kept dependency-light per the
//     task) reflect the DRAFT start/end. The page validates and decides whether
//     to apply them; this component only renders the inputs and the inline
//     validation message when `dateError` is non-null.
//
// Export (R12.5, R12.9): an ENABLED button that calls `onExport`. The page's
// handler performs no file export and leaves the graph unchanged.
//
// No `any` is used (Requirement 1.8). lucide icons only (Anti AI Slop, R21).

import { CalendarDays, ChevronDown, FileDown, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** One selectable member in the multi-select (an author of one or more logs). */
export interface MemberOption {
  id: string;
  label: string;
}

export interface GraphReviewControlsProps {
  /** The selectable members (authors present in the data), in display order. */
  memberOptions: ReadonlyArray<MemberOption>;
  /** Current selection: `"all"` (every member) or an explicit list of ids. */
  selectedMemberIds: string[] | "all";
  /** Report a new selection: `"all"` or an explicit (possibly empty) id list. */
  onMemberSelectionChange: (next: string[] | "all") => void;

  /** Draft start date (YYYY-MM-DD), reflecting what the user typed. */
  dateStart: string;
  /** Draft end date (YYYY-MM-DD), reflecting what the user typed. */
  dateEnd: string;
  /** Lower/upper bounds (full available range) used as input min/max hints. */
  minDate: string;
  maxDate: string;
  onDateStartChange: (value: string) => void;
  onDateEndChange: (value: string) => void;
  /** Inline validation message when the range is invalid (start > end); else null. */
  dateError: string | null;

  /** Export-to-PDF handler. Enabled; the page wires this to a no-op stub (R12.9). */
  onExport: () => void;
}

export function GraphReviewControls({
  memberOptions,
  selectedMemberIds,
  onMemberSelectionChange,
  dateStart,
  dateEnd,
  minDate,
  maxDate,
  onDateStartChange,
  onDateEndChange,
  dateError,
  onExport,
}: GraphReviewControlsProps) {
  const allIds = memberOptions.map((m) => m.id);

  // "all" sentinel and "explicit array covering every member" both read as
  // fully-selected; an empty explicit array reads as nothing selected (R12.7).
  const isAllChecked =
    selectedMemberIds === "all" || selectedMemberIds.length === allIds.length;
  const selectedCount =
    selectedMemberIds === "all" ? allIds.length : selectedMemberIds.length;

  function isMemberChecked(id: string): boolean {
    return selectedMemberIds === "all" || selectedMemberIds.includes(id);
  }

  function handleToggleAll(checked: boolean): void {
    // Checking "all" collapses to the sentinel; unchecking yields an empty
    // selection (which the page renders as the Empty_State, R12.7).
    onMemberSelectionChange(checked ? "all" : []);
  }

  function handleToggleMember(id: string, checked: boolean): void {
    // Expand the sentinel into the concrete id list before editing a single entry.
    const current = selectedMemberIds === "all" ? allIds : selectedMemberIds;
    const next = checked
      ? current.includes(id)
        ? current
        : [...current, id]
      : current.filter((existing) => existing !== id);
    // Collapse back to the sentinel when every member ends up selected.
    onMemberSelectionChange(next.length === allIds.length ? "all" : next);
  }

  const memberTriggerLabel =
    isAllChecked
      ? "All members"
      : selectedCount === 0
        ? "No members"
        : `${selectedCount} selected`;

  return (
    <>
      {/* Member multi-select (R12.1, R12.3). */}
      <div className="space-y-1.5">
        <Label
          htmlFor="graph-member-select"
          className="text-xs font-medium text-muted-foreground"
        >
          Members
        </Label>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              id="graph-member-select"
              variant="outline"
              className="w-full justify-between font-normal sm:w-52"
            >
              <span className="flex items-center gap-2 truncate">
                <Users className="text-muted-foreground" aria-hidden="true" />
                {memberTriggerLabel}
              </span>
              <ChevronDown
                className="text-muted-foreground"
                aria-hidden="true"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="max-h-72 w-56 overflow-y-auto"
          >
            <DropdownMenuLabel>Filter by member</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={isAllChecked}
              onCheckedChange={handleToggleAll}
              onSelect={(event) => event.preventDefault()}
            >
              All members
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {memberOptions.map((member) => (
              <DropdownMenuCheckboxItem
                key={member.id}
                checked={isMemberChecked(member.id)}
                onCheckedChange={(checked) =>
                  handleToggleMember(member.id, checked)
                }
                onSelect={(event) => event.preventDefault()}
              >
                {member.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Inclusive date-range picker (R12.2, R12.4, R12.8). */}
      <div className="space-y-1.5">
        <Label
          htmlFor="graph-date-start"
          className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
        >
          <CalendarDays className="size-3.5" aria-hidden="true" />
          Date range
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="graph-date-start"
            type="date"
            value={dateStart}
            min={minDate || undefined}
            max={maxDate || undefined}
            onChange={(event) => onDateStartChange(event.target.value)}
            aria-label="Start date"
            aria-invalid={dateError !== null}
            className="w-40"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            id="graph-date-end"
            type="date"
            value={dateEnd}
            min={minDate || undefined}
            max={maxDate || undefined}
            onChange={(event) => onDateEndChange(event.target.value)}
            aria-label="End date"
            aria-invalid={dateError !== null}
            className="w-40"
          />
        </div>
        {dateError !== null ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {dateError}
          </p>
        ) : null}
      </div>

      {/* Export-to-PDF button (R12.5, R12.9): enabled; no-op stub on the page. */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-transparent" aria-hidden="true">
          Export
        </span>
        <Button
          type="button"
          variant="outline"
          onClick={onExport}
          className="w-full sm:w-auto"
        >
          <FileDown aria-hidden="true" />
          Export to PDF
        </Button>
      </div>
    </>
  );
}
