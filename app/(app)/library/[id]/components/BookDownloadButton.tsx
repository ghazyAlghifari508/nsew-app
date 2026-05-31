"use client";

// NSEW Phase 2 Frontend — Book download control (task 19.2, Requirement 14.3)
//
// A `"use client"` button because it owns a click handler. It is labeled by the
// book's `file_format` (e.g. "Download PDF") and performs NO real file download:
// this is a strictly frontend-only build with no Supabase Storage and no real
// download delivery (requirements Introduction / Out of Scope; R14.3). Clicking
// only surfaces a non-blocking informational toast so the affordance gives
// visual feedback without implying a real transfer.
//
// No `any` is used (Requirement 1.8). Anti AI Slop: a single lucide icon, no
// emoji, default/medium elevation.

import { Download } from "lucide-react";
import { toast } from "sonner";

import type { BookFormat } from "@/types";
import { Button } from "@/components/ui/button";

export interface BookDownloadButtonProps {
  /** The book's file format; drives the button label (R14.3). */
  fileFormat: BookFormat;
  /** The book title, used in the no-op feedback message. */
  title: string;
}

export function BookDownloadButton({
  fileFormat,
  title,
}: BookDownloadButtonProps) {
  // R14.3: no real file download in this frontend-only build. The handler only
  // shows an informational toast — no navigation, no fetch, no file write.
  function handleDownload() {
    toast.info("Download isn't available in this preview build.", {
      description: `“${title}” would download as a ${fileFormat.toUpperCase()} file.`,
    });
  }

  return (
    <Button type="button" variant="default" onClick={handleDownload}>
      <Download className="h-4 w-4" aria-hidden="true" />
      Download {fileFormat.toUpperCase()}
    </Button>
  );
}
