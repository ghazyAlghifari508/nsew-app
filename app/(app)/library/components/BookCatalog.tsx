"use client";

// NSEW Phase 2 Frontend — Library catalog island (task 19.1)
//
// The interactive `"use client"` island for the Library_Page (Requirement 13).
// `page.tsx` is a Server Component that composes this island; all client state
// (the in-session store, the title search term, the selected tag, the hydration
// gate, and the unavailable-book banner) lives here.
//
// Behaviour mapped to Requirement 13:
//   • R13.1  — On load, render the book catalog sourced from the store
//              (`state.books`).
//   • R13.2  — A title search control filtering via `filterBooksByTitle`
//              (Substring_Search; reused, never reimplemented).
//   • R13.3  — A Tag filter `Select` whose all-Tags option ("All tags") is the
//              default selection.
//   • R13.4  — Entering a term shows only books whose titles contain it
//              (case-insensitive substring) AND that satisfy the active tag
//              filter.
//   • R13.5  — Selecting a specific tag shows only books linked to that tag via
//              `state.bookTags` AND that match the active search term.
//   • R13.6  — Selecting a book whose data exists navigates to `/library/[id]`.
//   • R13.7  — If the selected book is invalid/missing, DO NOT navigate; show an
//              inline "unavailable" message, remain on the page, and retain the
//              active search term and tag filter. Navigation is programmatic so
//              a thrown failure is catchable.
//   • R13.8 / R20.1 — Show a Loading_Skeleton during the brief client hydration
//              phase; once books are displayed the skeleton is gone.
//   • R13.9 / R20.3 — Show a friendly Empty_State (with a suggested next action)
//              when no books match the active search and tag filter.
//   • R13.10 — While the search control is empty/whitespace, show all books that
//              satisfy the active tag filter (handled by `filterBooksByTitle`,
//              whose empty/whitespace query matches everything).
//
// Layout (Anti AI Slop, R21.4): a single-column, list-forward catalog of
// stacked rows — NOT a default 3-column card grid. lucide icons only; one
// consistent badge system; no heavy shadow or decorative gradient. No `any`
// is used (R1.8).

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, BookOpen, Search, SearchX } from "lucide-react";

import type { Book, Tag } from "@/types";
import { filterBooksByTitle } from "@/lib/search";
import { useStore } from "@/lib/store/AppStoreProvider";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

/** Sentinel value for the "All tags" option (no tag constraint, R13.3). */
const ALL_TAGS = "all" as const;
type TagFilterValue = typeof ALL_TAGS | string;

/** Inline message shown when a selected book is invalid/missing (R13.7). */
const UNAVAILABLE_MESSAGE =
  "That book is unavailable right now. Please try selecting another title.";

export function BookCatalog() {
  const router = useRouter();
  const { state } = useStore();
  const { books, tags, bookTags } = state;

  // Two independent filter dimensions. The search term starts empty so all
  // books show (R13.10); the tag filter starts at "all" so it is unconstrained
  // and the all-Tags option is selected by default (R13.3).
  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState<TagFilterValue>(ALL_TAGS);

  // Inline unavailable-book banner state (R13.7). Held separately from the list
  // and the filters so surfacing it never clears the catalog, the search term,
  // or the tag filter.
  const [unavailable, setUnavailable] = useState<string | null>(null);

  // Hydration gate (R13.8): the store is client-only, so we render a skeleton
  // on the server and the first client paint, then reveal the catalog on mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Tags that are actually linked to at least one book, in `tags` order. These
  // are the meaningful options for the Tag filter alongside "All tags" (R13.3).
  const availableTags = useMemo<Tag[]>(() => {
    const usedTagIds = new Set(bookTags.map((bt) => bt.tag_id));
    return tags.filter((tag) => usedTagIds.has(tag.id));
  }, [tags, bookTags]);

  // The set of book ids linked to the selected tag (R13.5). Recomputed only
  // when the link table or the selected tag changes.
  const bookIdsForSelectedTag = useMemo<Set<string> | null>(() => {
    if (tagFilter === ALL_TAGS) {
      return null; // no tag constraint
    }
    return new Set(
      bookTags
        .filter((bt) => bt.tag_id === tagFilter)
        .map((bt) => bt.book_id),
    );
  }, [bookTags, tagFilter]);

  // Composite result: title Substring_Search ∩ tag filter (R13.4, R13.5,
  // R13.7-combine, R13.10). Title search reuses the pure `filterBooksByTitle`
  // helper; the tag constraint is applied on top, so the two dimensions
  // combine with logical AND.
  const visibleBooks = useMemo<Book[]>(() => {
    const byTitle = filterBooksByTitle(books, query);
    if (bookIdsForSelectedTag === null) {
      return byTitle;
    }
    return byTitle.filter((book) => bookIdsForSelectedTag.has(book.id));
  }, [books, query, bookIdsForSelectedTag]);

  // Tag names per book id, for the row badges (one consistent badge system).
  const tagNamesByBook = useMemo<Map<string, string[]>>(() => {
    const tagNameById = new Map(tags.map((tag) => [tag.id, tag.name]));
    const byBook = new Map<string, string[]>();
    for (const link of bookTags) {
      const name = tagNameById.get(link.tag_id);
      if (name === undefined) {
        continue;
      }
      const existing = byBook.get(link.book_id);
      if (existing === undefined) {
        byBook.set(link.book_id, [name]);
      } else {
        existing.push(name);
      }
    }
    return byBook;
  }, [tags, bookTags]);

  // Programmatic navigation so a thrown failure is catchable (R13.6, R13.7). We
  // first re-validate the book against the store; an invalid/missing book never
  // triggers navigation and instead shows the inline unavailable message while
  // the search term and tag filter are retained (they live in separate state).
  const navigateToBook = useCallback(
    (book: Book) => {
      const isValid =
        typeof book.id === "string" &&
        book.id.length > 0 &&
        books.some((b) => b.id === book.id);

      if (!isValid) {
        setUnavailable(UNAVAILABLE_MESSAGE);
        return;
      }

      setUnavailable(null);
      try {
        router.push(`/library/${book.id}`);
      } catch {
        setUnavailable(UNAVAILABLE_MESSAGE);
      }
    },
    [router, books],
  );

  const clearFilters = useCallback(() => {
    setQuery("");
    setTagFilter(ALL_TAGS);
  }, []);

  // During the brief hydration phase, mirror the list layout with a skeleton
  // (R13.8).
  if (!mounted) {
    return <LoadingSkeleton variant="list" rows={6} />;
  }

  const hasAnyBooks = books.length > 0;
  const hasResults = visibleBooks.length > 0;

  return (
    <div className="space-y-4">
      {/* Controls: title search (R13.2) + tag filter (R13.3) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <label
            htmlFor="library-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Search by title
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="library-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the catalog…"
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span
            id="library-tag-filter-label"
            className="text-xs font-medium text-muted-foreground"
          >
            Tag
          </span>
          <Select
            value={tagFilter}
            onValueChange={(value) => setTagFilter(value)}
          >
            <SelectTrigger
              aria-labelledby="library-tag-filter-label"
              className="w-full sm:w-56"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_TAGS}>All tags</SelectItem>
              {availableTags.map((tag) => (
                <SelectItem key={tag.id} value={tag.id}>
                  {tag.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Unavailable-book banner (R13.7): catalog and filters are retained. */}
      {unavailable !== null ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
          <span>{unavailable}</span>
        </div>
      ) : null}

      {/* Results (R13.9 / R20.3 empty states, else the list-forward catalog) */}
      {!hasResults ? (
        hasAnyBooks ? (
          <EmptyState
            icon={SearchX}
            title="No books match your search"
            message="Try a different title or tag, or clear your filters to see the whole catalog."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={BookOpen}
            title="The library is empty"
            message="Study materials will appear here once books have been added to the catalog."
          />
        )
      ) : (
        <ul className="space-y-3" aria-label="Book catalog">
          {visibleBooks.map((book) => {
            const bookTagNames = tagNamesByBook.get(book.id) ?? [];
            return (
              <li key={book.id}>
                <div
                  role="link"
                  tabIndex={0}
                  aria-label={`Open ${book.title}`}
                  className="flex cursor-pointer items-start gap-4 rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  onClick={() => navigateToBook(book)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      navigateToBook(book);
                    }
                  }}
                >
                  <span
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
                    aria-hidden
                  >
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-foreground">
                        {book.title}
                      </h2>
                      <Badge
                        variant="outline"
                        className="font-normal uppercase"
                      >
                        {book.file_format}
                      </Badge>
                    </div>
                    <p className="line-clamp-2 max-w-prose text-sm text-muted-foreground">
                      {book.description}
                    </p>
                    {bookTagNames.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {bookTagNames.map((name) => (
                          <Badge
                            key={name}
                            variant="secondary"
                            className="font-normal"
                          >
                            {name}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
