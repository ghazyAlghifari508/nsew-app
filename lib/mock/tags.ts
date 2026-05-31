// NSEW Phase 2 Frontend — mock tag seed (Requirement 1.6, PRD 4.12)
//
// A focused tag set for an esoteric-wisdom school. Linked to logs and books via
// ./log_tags.ts and ./book_tags.ts using these stable ids.

import type { Tag } from "@/types";

export const tags: Tag[] = [
  { id: "tag-meditation", name: "Meditation" },
  { id: "tag-alchemy", name: "Alchemy" },
  { id: "tag-symbolism", name: "Symbolism" },
  { id: "tag-dreamwork", name: "Dreamwork" },
  { id: "tag-ritual", name: "Ritual Practice" },
  { id: "tag-cosmology", name: "Cosmology" },
  { id: "tag-ethics", name: "Ethics" },
  { id: "tag-foundations", name: "Foundations" },
];
