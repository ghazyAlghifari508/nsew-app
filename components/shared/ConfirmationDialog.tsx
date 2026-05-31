"use client";

// NSEW Phase 2 Frontend — ConfirmationDialog (task 10.1)
//
// A reusable ShadCN Dialog gate for destructive actions (Requirements 20.6,
// 20.8, 20.9). It requires explicit confirmation before an action proceeds:
//   • Confirm -> invokes `onConfirm` and closes (R20.9).
//   • Cancel / dismiss (button, overlay, Esc, X) -> invokes `onCancel` if given
//     and closes WITHOUT running the action, leaving data unchanged (R20.8).
//
// Designed to be reused by dashboard announcement take-down, book-note delete,
// and admin user suspend. It is a controlled component (`open`/`onOpenChange`)
// with an optional `trigger` for the uncontrolled-trigger pattern.
//
// Client Component: it owns interactive handlers. No `any` (Requirement 1.8).
// Anti AI Slop: optional lucide icon only, destructive variant for the confirm
// button, no emoji / oversized shadow (Requirement 21).

import type { ReactNode } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface ConfirmationDialogProps {
  /** Controlled open state of the dialog. */
  open: boolean;
  /** Called when the dialog requests an open-state change (Radix contract). */
  onOpenChange: (open: boolean) => void;
  /** Dialog heading (e.g. "Take down announcement?"). */
  title: string;
  /** Supporting text describing the consequence of confirming. */
  description?: string;
  /** Label for the confirm button. Defaults to "Confirm". */
  confirmLabel?: string;
  /** Label for the cancel button. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Invoked when the user confirms; the destructive action runs here (R20.9). */
  onConfirm: () => void;
  /** Optional handler invoked when the user cancels/dismisses (R20.8). */
  onCancel?: () => void;
  /**
   * Visual treatment of the confirm button. Destructive by default since this
   * dialog gates destructive actions.
   */
  confirmVariant?: "destructive" | "default";
  /**
   * Optional trigger element. When provided it is wrapped in `DialogTrigger`
   * (`asChild`) so callers can open the dialog from a button without managing a
   * separate open handler. The controlled `open`/`onOpenChange` still apply.
   */
  trigger?: ReactNode;
}

/**
 * A confirmation gate for destructive actions. Confirming runs `onConfirm`;
 * cancelling or dismissing runs `onCancel` (if provided) and never runs the
 * action. In both cases the dialog closes via `onOpenChange(false)`.
 */
export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  confirmVariant = "destructive",
  trigger,
}: ConfirmationDialogProps) {
  // Confirm runs the action then closes directly via the raw `onOpenChange`
  // prop (NOT `handleOpenChange`), so the cancel path is never triggered.
  function handleConfirm() {
    onConfirm();
    onOpenChange(false);
  }

  // Any close that is not an explicit confirm — the Cancel button (a
  // `DialogClose`), the X, the overlay, or Esc — routes through here, so
  // `onCancel` runs exactly once and the action never runs on dismissal (R20.8).
  function handleOpenChange(next: boolean) {
    if (!next) {
      onCancel?.();
    }
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          {/* Cancel closes via DialogClose, which routes through
              handleOpenChange(false) and invokes onCancel exactly once. */}
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant={confirmVariant}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
