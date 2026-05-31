# Implementation Plan: NSEW Phase 2 Frontend

## Overview

This plan implements the strictly frontend-only NSEW Phase 2 application in **TypeScript** on **Next.js 14 (App Router)** with **TailwindCSS** and **ShadCN UI**, exactly as specified in the design. The build has no backend, no Supabase, and no real network calls; all data is seeded from `/lib/mock/` into an in-session client store.

The approach is incremental and bottom-up so every step builds on the previous one with no orphaned code:

1. Scaffold the project, types, and Anti AI Slop design system.
2. Build the pure logic layer in `/lib` (permissions, visibility, search, filters, sorting, derivations, validation) — the basis of the 28 correctness properties.
3. Build the client store (`AppStoreProvider` + reducer + selectors).
4. Build shared components, login, and the navigation chrome.
5. Build each page (with its `loading.tsx` / `error.tsx` / empty states) on top of that foundation.
6. Wire integration/smoke checks and verify a clean production build.

Per the design's Testing Strategy, the tooling is **Vitest** (single-run `vitest --run`), **fast-check** for property-based tests (each of the 28 properties is one property test running ≥100 iterations), and **React Testing Library** for component/interaction tests with `next/navigation` mocked. Each property test is tagged `// Feature: nsew-phase2-frontend, Property {number}: {property_text}`.

Conventions from AGENTS.md are followed: Server Components by default with `"use client"` islands only where needed; `next/link` and `next/image` throughout; shared components in `/components/shared/`, page-specific components inside their route folder; types in `/types/`; lucide-react icons only.

## Tasks

- [x] 1. Scaffold Next.js 14 project and tooling
  - [x] 1.1 Initialize the Next.js 14 App Router project with TypeScript and Tailwind
    - Create a Next.js project pinned to `>= 14.0.0 < 15.0.0` using the App Router (`/app`), TypeScript, and TailwindCSS
    - Establish the folder structure from the design: `/app` (with `(app)` route group and `/login`), `/components/ui`, `/components/shared`, `/lib`, `/lib/mock`, `/lib/store`, `/types`
    - Enable strict TypeScript and configure ESLint with the `no-explicit-any` rule so hand-authored `.ts`/`.tsx` files cannot use `any`
    - Configure `next/font` (no external font CDN)
    - _Requirements: 1.1, 1.2, 1.3, 1.8, 1.10_

  - [x] 1.2 Install and configure ShadCN UI with required components
    - Initialize ShadCN UI within the project
    - Generate the required components into `/components/ui`: Button, Input, Card, Dialog, Table, Badge, Select, Tabs, Sheet, DropdownMenu, Avatar, and Skeleton
    - Add the toast system (`sonner`/`toast`) used for success notifications
    - _Requirements: 1.4, 1.5_

  - [ ]* 1.3 Set up the testing toolchain
    - Install and configure Vitest (single-run mode), fast-check, and React Testing Library
    - Add a `next/navigation` mock helper for asserting navigation targets without a real router
    - Add an npm script to run tests once (`vitest --run`)
    - _Requirements: 1.1_

- [x] 2. Define shared types and the Anti AI Slop design system
  - [x] 2.1 Define Core_Entity and UI types in `/types/index.ts`
    - Declare `Role`, `MemberRank`, `LogType`, `LogStatus`, `NotificationType`, `VisibilityOption`, `BookFormat`, `AttachmentFormat`
    - Declare Core_Entity interfaces mirroring Tech Stack 1.11 fields exactly: `User`, `Log`, `Comment`, `Book`, `BookNote`, `Notification`, `Tag`, plus `LogTag`/`BookTag` and the UI-only `Announcement`
    - Mark UI extension fields (e.g. `username`, `display_name`, `rank`, `status`, `is_pinned`, `file_format`, `attachment_format`) with clear comments; use no `any`
    - _Requirements: 1.7, 1.8_

  - [x] 2.2 Implement the Anti AI Slop design system and theming
    - Define the limited palette (≤3 hues + one neutral ramp) as CSS variables in `globals.css` consumed by the Tailwind/ShadCN theme
    - Set a disciplined typography scale (no `text-6xl`/`text-7xl`); default to flat/medium elevation (never `shadow-xl`/`shadow-2xl`); no multi-hue decorative gradients
    - Establish mobile-first responsive base so pages render without horizontal scroll from 320–1920px
    - _Requirements: 2.7, 2.8, 21.1, 21.2, 21.3, 21.4, 21.5, 21.6_

- [x] 3. Create mock data seeds
  - [x] 3.1 Author the mock data modules in `/lib/mock/`
    - Create `users.ts`, `logs.ts`, `comments.ts`, `books.ts`, `notifications.ts`, `tags.ts` (plus announcements, log_tags, book_tags seed data) as typed arrays
    - Cover all six roles and member ranks; 15–20 logs spanning all four `Log_Type`s and multiple visibilities; comments across several logs; books across all formats with and without notes; notifications of all four types (read and unread); pinned and unpinned announcements
    - _Requirements: 1.6_

  - [ ]* 3.2 Write a type-shape test for the seeds
    - Assert each Core_Entity seed object contains the Tech Stack 1.11 fields
    - _Requirements: 1.7_

- [x] 4. Implement permissions and visibility logic
  - [x] 4.1 Implement `/lib/permissions.ts`
    - Implement `isRolePermitted`, `canInteract`, `canAccessAdmin`, `canManageAnnouncements`, `canManageNotes`, `canShowRolePreview`, `hasGraphReviewControls`, `canManageAnonymousOption` as pure functions
    - _Requirements: 2.4, 2.11, 4.3, 4.6, 4.7, 4.8, 5.1, 5.4, 6.3, 6.4, 8.10, 9.6, 9.7, 12.6, 14.4, 14.5_

  - [ ]* 4.2 Write property test for role-guard membership
    - **Property 1: Role-guard membership**
    - **Validates: Requirements 2.4, 2.11, 4.6, 4.7, 6.3, 6.4, 9.6, 9.7, 12.6, 14.4, 14.5**

  - [ ]* 4.3 Write property test for Read-Only interaction gate
    - **Property 2: Read-Only cannot interact**
    - **Validates: Requirements 5.1, 5.4, 8.10**

  - [ ]* 4.4 Write property test for role-preview switcher visibility
    - **Property 5: Role-preview switcher visibility**
    - **Validates: Requirements 4.3, 4.8**

  - [x] 4.5 Implement `/lib/visibility.ts`
    - Implement `resolveVisibilityOptions(role)` (exact per-role sets, most-restrictive-first), `defaultVisibility(role)`, and `classifyGraphVisibility(v)`
    - _Requirements: 9.2, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 11.5_

  - [ ]* 4.6 Write property test for visibility option sets per role
    - **Property 6: Visibility option sets per role**
    - **Validates: Requirements 9.2, 10.1, 10.2, 10.3, 10.4, 10.6, 10.7**

- [x] 5. Implement search, filters, and sorting logic
  - [x] 5.1 Implement `/lib/search.ts`
    - Implement `normalizeQuery`, `matchesSubstring` (trimmed, case-insensitive `includes`; empty/whitespace matches all), `filterBooksByTitle`, `filterMembersByUsername`
    - _Requirements: 13.2, 13.4, 13.5, 13.10, 15.2, 15.3, 15.4_

  - [ ]* 5.2 Write property test for case-insensitive trimmed substring search
    - **Property 7: Case-insensitive trimmed substring search**
    - **Validates: Requirements 13.2, 13.4, 13.5, 13.10, 15.2, 15.3, 15.4**

  - [x] 5.3 Implement `/lib/filters.ts`
    - Implement `filterLogs` (AND of Log_Type + visibility, "All" removes a constraint)
    - Implement `filterGraphNodes` (AND of Log_Type, graph-visibility, member selection, inclusive date range; empty member selection yields empty) and `isValidDateRange`
    - _Requirements: 7.1, 7.4, 7.5, 7.6, 11.5, 11.6, 11.7, 12.3, 12.4, 12.7, 12.8_

  - [ ]* 5.4 Write property test for logs-list composite filtering
    - **Property 8: Logs-list composite filtering**
    - **Validates: Requirements 7.1, 7.4, 7.5, 7.6**

  - [ ]* 5.5 Write property test for graph-node composite filtering
    - **Property 9: Graph-node composite filtering**
    - **Validates: Requirements 11.5, 11.6, 11.7, 12.3, 12.4, 12.7**

  - [ ]* 5.6 Write property test for invalid date range rejection
    - **Property 10: Invalid date range is rejected**
    - **Validates: Requirements 12.8**

  - [x] 5.7 Implement `/lib/sorting.ts`
    - Implement `sortAnnouncements`, `recentPublicLogs`, `logsByLatestComment`, `sortNotesByDateDesc`, `sortNotificationsDesc`
    - _Requirements: 6.2, 6.5, 6.6, 14.2, 16.1_

  - [ ]* 5.8 Write property test for announcement ordering
    - **Property 16: Announcement ordering**
    - **Validates: Requirements 6.2**

  - [ ]* 5.9 Write property test for bounded recent-public-log selection
    - **Property 17: Bounded recent-public-log selection**
    - **Validates: Requirements 6.5**

  - [ ]* 5.10 Write property test for bounded latest-comment selection
    - **Property 18: Bounded latest-comment selection**
    - **Validates: Requirements 6.6**

  - [ ]* 5.11 Write property test for notes/notifications descending order
    - **Property 19: Notes and notifications descending order**
    - **Validates: Requirements 14.2, 16.1**

- [x] 6. Implement derivation helpers
  - [x] 6.1 Implement derivation helpers in `/lib`
    - Implement author-label/greeting derivation (Anonymous iff `is_anonymous`; greeting = `display_name` else `username`)
    - Implement logs-list visibility filter options (`{All}` plus distinct visibilities present)
    - Implement login credential matching against the seed
    - Implement navigation active-state predicate (`isNavLinkActive`)
    - Implement per-user notification selection + unread predicate
    - Implement `logsToGraphNodes` (one node per filtered log, carrying its `id`)
    - _Requirements: 2.12, 3.5, 3.6, 6.1, 7.3, 8.2, 11.1, 11.2, 16.1, 16.3_

  - [ ]* 6.2 Write property test for author label and greeting derivation
    - **Property 21: Author label and greeting derivation**
    - **Validates: Requirements 6.1, 8.2**

  - [ ]* 6.3 Write property test for logs-list visibility filter options
    - **Property 22: Logs-list visibility filter options**
    - **Validates: Requirements 7.3**

  - [ ]* 6.4 Write property test for login credential matching
    - **Property 24: Login credential matching**
    - **Validates: Requirements 3.5, 3.6**

  - [ ]* 6.5 Write property test for navigation active-state
    - **Property 23: Navigation active-state is exact and unique**
    - **Validates: Requirements 2.12**

  - [ ]* 6.6 Write property test for per-user notification selection and unread indicator
    - **Property 20: Per-user notification selection and unread indicator**
    - **Validates: Requirements 16.1, 16.3**

  - [ ]* 6.7 Write property test for graph node/log correspondence
    - **Property 11: Graph node/log correspondence**
    - **Validates: Requirements 11.1, 11.2**

- [x] 7. Implement form validation schemas
  - [x] 7.1 Implement Zod schemas and exported predicate helpers
    - Implement `loginSchema` (email required, valid format, ≤254 chars; password required, ≤128 chars)
    - Implement `commentSchema` (1–1000 chars, non-whitespace) and `newLogSchema` (log_type required; content non-whitespace ≤5000; visibility required; ≤10 tags each 1–30 chars; anonymous optional)
    - Export the validation predicates as pure helpers so they are property-testable independent of react-hook-form
    - _Requirements: 3.2, 3.3, 3.4, 8.4, 8.5, 8.9, 9.3, 9.4, 9.5, 9.9, 9.10, 9.11, 20.4, 20.7_

  - [ ]* 7.2 Write property test for login form validation
    - **Property 25: Login form validation**
    - **Validates: Requirements 3.2, 3.3, 3.4, 20.7**

  - [ ]* 7.3 Write property test for comment validation
    - **Property 26: Comment validation**
    - **Validates: Requirements 8.4, 8.5, 8.9, 20.7**

  - [ ]* 7.4 Write property test for new-log validation
    - **Property 27: New-log validation**
    - **Validates: Requirements 9.3, 9.4, 9.5, 9.9, 9.10, 9.11, 20.4, 20.7**

- [x] 8. Implement the in-session store and state management
  - [x] 8.1 Implement the store reducer, actions, and `AppState`
    - Implement the typed reducer in `/lib/store/reducer.ts` with all `AppAction` variants; every action pure and returning a new state object
    - Enforce no-op for any mutating action dispatched while the active role is `read_only`; append/remove/update actions affect exactly one entity and preserve all others
    - _Requirements: 5.3, 5.6, 6.8, 8.8, 9.8, 14.11, 16.4, 18.8, 18.9, 19.3_

  - [x] 8.2 Implement `AppStoreProvider`, session hooks, and selectors
    - Create the `"use client"` provider using `useReducer`, seeded once from `/lib/mock`, mounted in the root `app/layout.tsx`
    - Implement `useSession` (`activeRole = previewRole ?? signedInRole`, `isPreviewing`) and `useStore`, plus memoized selectors
    - _Requirements: 4.2, 4.5, 4.9, 4.10_

  - [ ]* 8.3 Write property test for Read-Only store immutability
    - **Property 3: Read-Only store immutability**
    - **Validates: Requirements 5.3, 5.6**

  - [ ]* 8.4 Write property test for active-role derivation and preview reset
    - **Property 4: Active-role derivation and preview reset**
    - **Validates: Requirements 4.2, 4.5, 4.9, 4.10**

  - [ ]* 8.5 Write property test for append mutations
    - **Property 12: Append mutations add exactly the new entity**
    - **Validates: Requirements 8.8, 9.8**

  - [ ]* 8.6 Write property test for targeted-remove mutations
    - **Property 13: Targeted-remove mutations remove only the target**
    - **Validates: Requirements 6.8, 14.11**

  - [ ]* 8.7 Write property test for targeted-field updates
    - **Property 14: Targeted-field updates change only the target entity**
    - **Validates: Requirements 16.4, 18.8, 18.9**

  - [ ]* 8.8 Write property test for the email-preference toggle
    - **Property 15: Email-preference toggle is a faithful, idempotent setter**
    - **Validates: Requirements 19.3**

  - [ ]* 8.9 Write property test for destructive-cancel immutability
    - **Property 28: Destructive-cancel leaves data unchanged**
    - **Validates: Requirements 6.9, 14.12, 18.10, 20.8**

- [x] 9. Checkpoint - logic and store layer
  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Implement shared components and universal states
  - [x] 10.1 Implement `RoleGuard` and universal-state components
    - Implement `RoleGuard` (delegates to `isRolePermitted`; `hide`/`disable` modes; `fallback`)
    - Implement `LoadingSkeleton` (content-mirroring ShadCN Skeleton blocks), `EmptyState` (friendly message + lucide icon + suggested action), `ErrorState` (message + retry wired to `reset()`), and `ConfirmationDialog` (ShadCN Dialog gate)
    - Implement `PageHeader` (consistent title block, no SaaS hero)
    - _Requirements: 4.6, 4.7, 20.1, 20.2, 20.3, 20.6, 21.4_

  - [ ]* 10.2 Write component tests for RoleGuard and confirmation dialog
    - Test `RoleGuard` hide/disable behavior and `ConfirmationDialog` confirm/cancel flows
    - _Requirements: 4.6, 4.7, 20.6, 20.8, 20.9_

- [x] 11. Implement login and mock authentication
  - [x] 11.1 Implement the Login page (`/login`)
    - Build the `react-hook-form` + Zod login form (email + password fields) with inline `FormMessage` validation
    - On valid submit, look up the user via the credential-matching helper; on match dispatch `LOGIN` and `router.push("/dashboard")` (≤2s); on no match stay, retain email, show "email or password is incorrect"
    - Ensure no navigation chrome renders on `/login`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 2.9, 20.4, 20.5, 20.7_

  - [ ]* 11.2 Write component tests for the login form
    - Test field presence, inline validation messages, success navigation (mocked), and credential-mismatch error with retained email
    - _Requirements: 3.1, 3.5, 3.6_

- [x] 12. Implement navigation chrome and role preview
  - [x] 12.1 Implement the authenticated layout and navigation
    - Build `(app)/layout.tsx` rendering `Sidebar` (name + role/rank, nav links, active-state styling, admin link gated by `canAccessAdmin`) and `Header`
    - Implement `MobileNav` (ShadCN Sheet, collapsed by default < 768px, same links as sidebar)
    - Redirect to `/login` when no mock user is signed in (UI-only guard); render no chrome when signed out
    - Use `next/link` for all internal links and `next/image` for images
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.9, 2.10, 2.11, 2.12_

  - [x] 12.2 Implement `RolePreviewSwitcher` and `PreviewBanner`
    - Build the admin-only Select of the six roles + "Exit preview"; gate rendering via `canShowRolePreview(signedInRole)`
    - Dispatch `SET_PREVIEW_ROLE` / `CLEAR_PREVIEW_ROLE`; re-render role-dependent UI within 1s
    - Show `PreviewBanner` persistently while `isPreviewing`
    - _Requirements: 4.1, 4.3, 4.4, 4.5, 4.8, 4.9, 4.10_

  - [ ]* 12.3 Write component tests for navigation and role preview
    - Test chrome rendering signed-in vs signed-out, mobile Sheet open/links, admin link gating, active-state uniqueness, and role-preview selection re-rendering role-dependent UI
    - _Requirements: 2.1, 2.9, 2.10, 2.12, 4.4, 4.5_

- [x] 13. Checkpoint - foundation, auth, and navigation
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Implement the Dashboard page (`/dashboard`)
  - [x] 14.1 Build the Dashboard segment and content
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render greeting (display name fallback to username)
    - Render announcements via `sortAnnouncements`; pin/take-down controls gated by `canManageAnnouncements`; take-down opens `ConfirmationDialog` → `DELETE_ANNOUNCEMENT`; pin toggles `TOGGLE_PIN_ANNOUNCEMENT`
    - Render "recent public logs" (≤5, others only) and "active discussions" (≤5 by latest comment); use an editorial two-region layout (not a 3-column card grid)
    - Render Loading_Skeleton during hydration and per-section Empty_States; hide pin/take-down controls while loading or empty
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11, 20.1, 20.3, 21.4_

  - [ ]* 14.2 Write component tests for the Dashboard
    - Test greeting fallback, role-gated pin/take-down controls, take-down confirm/cancel flows, and loading/empty states
    - _Requirements: 6.1, 6.3, 6.4, 6.7, 6.9, 6.10, 6.11_

- [x] 15. Implement the Logs list and Log detail pages
  - [x] 15.1 Build the Logs list page (`/logs`)
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render the current user's logs with Log_Type and visibility `Select` filters
    - Build visibility filter options from distinct visibilities present plus "All"; filter via `filterLogs`; row click → `/logs/[id]`
    - Handle navigation failure (error message, remain, retain list); Loading_Skeleton and Empty_State
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 20.1, 20.3_

  - [x] 15.2 Build the Log detail page (`/logs/[id]`)
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; show type, content, visibility, tags, author (or "Anonymous" when `is_anonymous`)
    - Render the comment thread; show the comment input only when `canInteract(activeRole)` (`commentSchema` 1–1000 chars, non-whitespace); submit → `ADD_COMMENT`, append to thread, retaining text on validation failure
    - Not-found id → not-found Empty_State (no content/thread); Loading_Skeleton while loading
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10, 20.1, 20.3, 20.5_

  - [ ]* 15.3 Write component tests for logs list and log detail
    - Test fixed Log_Type filter options, navigation on row click (mocked), anonymous author label, not-found empty state, and read-only hiding the comment input
    - _Requirements: 7.2, 7.7, 8.2, 8.6, 8.10_

- [x] 16. Implement the New Log page (`/logs/new`)
  - [x] 16.1 Build the New Log form and role-based visibility
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; build the `react-hook-form` + Zod form (`newLogSchema`) with Log_Type, content, visibility, optional tags, optional anonymous
    - Populate visibility from `resolveVisibilityOptions(activeRole)` defaulting to `defaultVisibility`; reset options + default when active role changes
    - Hide anonymous option for `teacher`, offer for senior/intermediate/member
    - On valid submit → `ADD_LOG` then `router.push("/logs")`; under `read_only` disable controls, show view-only message, block submission
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10, 9.11, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 5.3, 5.5, 20.4, 20.5, 20.7_

  - [ ]* 16.2 Write component tests for the New Log page
    - Test per-role visibility option sets, anonymous option visibility, role-change resetting options, and the read-only view-only message with blocked submission
    - _Requirements: 9.6, 9.7, 10.6, 10.7, 5.5_

- [x] 17. Implement the Graph page (`/graph`)
  - [x] 17.1 Build the Graph visualization and base filters
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; build the Recharts `ScatterChart` (lazy-loaded via `next/dynamic`, `ssr: false`) rendering one node per filtered log (X = `log_date`, Y = `log_type` band, color by `log_type`)
    - Provide Log_Type filter ("all types" + four types) and visibility filter ("all"/`public`/`only teacher`); apply via `filterGraphNodes`
    - Node click → `/logs/[id]`; navigation failure shows error, remains, retains nodes; Loading_Skeleton and Empty_State
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 11.10, 21.3_

  - [x] 17.2 Build Teacher/Admin graph review controls
    - Gate via `hasGraphReviewControls`: member multi-select (default all), date range picker (default full range), enabled export-to-PDF button
    - Apply member + inclusive date-range filters; reject invalid range (`start > end`) with inline message, retaining prior nodes; export button performs no file export and leaves the view unchanged
    - Empty member selection or no matching nodes → Empty_State; hide all three controls for non-teacher/admin roles
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8, 12.9_

  - [ ]* 17.3 Write component tests for the Graph page
    - Test fixed filter option lists, role-gated review controls, invalid date-range inline message, and export no-op stub
    - _Requirements: 11.4, 12.6, 12.8, 12.9_

- [x] 18. Checkpoint - core member pages
  - Ensure all tests pass, ask the user if questions arise.

- [x] 19. Implement the Library and Book detail pages
  - [x] 19.1 Build the Library page (`/library`)
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render the catalog with a title `Substring_Search` control and a Tag filter (all-Tags default)
    - Combine `filterBooksByTitle` ∩ tag filter; card/list click → `/library/[id]`; invalid/missing book shows "unavailable" message, no navigation, retains query + filter
    - Use a list-forward catalog layout (not a default 3-column card grid); Loading_Skeleton and Empty_State
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7, 13.8, 13.9, 13.10, 20.1, 20.3, 21.4_

  - [x] 19.2 Build the Book detail page (`/library/[id]`)
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; show title, description, tags; render notes via `sortNotesByDateDesc` with creation dates; show attachment reference when present
    - Show a download control labeled by `file_format` that performs no real download
    - Note create/edit/delete controls gated by `canManageNotes`; delete → `ConfirmationDialog` → `DELETE_NOTE` + success toast; cancel retains note; if the dialog cannot be shown, do not remove
    - Not-found id → not-found Empty_State (no content/notes/download), falling back to `error.tsx` if the empty state fails to render; notes Empty_State when none; Loading_Skeleton while loading
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 14.9, 14.10, 14.11, 14.12, 14.13, 20.1, 20.3, 20.6_

  - [ ]* 19.3 Write component tests for Library and Book detail
    - Test substring search + tag filtering results, unavailable-book message retaining query/filter, role-gated note controls, delete confirm/cancel flows, download no-op, attachment rendering, and not-found/notes empty states
    - _Requirements: 13.7, 14.3, 14.4, 14.5, 14.6, 14.10, 14.11, 14.12, 14.13_

- [x] 20. Implement the Members directory (`/members`)
  - [x] 20.1 Build the Members page
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render all members (username + rank) with a search control (≤100 chars) using `filterMembersByUsername` (trimmed, case-insensitive); empty/whitespace term shows all
    - Loading_Skeleton (other UI may show alongside) and Empty_State when no match
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 20.1, 20.3_

  - [ ]* 20.2 Write component tests for the Members page
    - Test username substring filtering, all-members-on-empty-term, and empty state
    - _Requirements: 15.3, 15.4, 15.6_

- [x] 21. Implement the Notifications page (`/notifications`)
  - [x] 21.1 Build the Notifications page
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render the current user's notifications newest-first via `sortNotificationsDesc`, each showing type, reference, timestamp, and a persistent unread indicator on unread items
    - Clicking an unread item → `MARK_NOTIFICATION_READ` (indicator removed ≤1s, no reload)
    - Loading_Skeleton; Empty_State when zero notifications; error state on retrieval failure leaving prior data unchanged
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7, 20.1, 20.2, 20.3_

  - [ ]* 21.2 Write component tests for the Notifications page
    - Test newest-first ordering, unread indicator presence/absence, click-to-read removing the indicator, and empty/error states
    - _Requirements: 16.2, 16.3, 16.4, 16.5, 16.6, 16.7_

- [x] 22. Implement the Admin hub and User Management pages
  - [x] 22.1 Build the Admin hub (`/admin`)
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; when `activeRole === "admin"` render exactly four sub-menus (User Management, Announcement Management, Content Moderation, Activity Monitor) navigating within 2s
    - Non-admin → "administrator privileges required" message and no sub-menus; if any sub-menu is missing → "hub unavailable" and render none (all-or-nothing)
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

  - [x] 22.2 Build the Admin Users page (`/admin/users`)
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render a user table (username, role, rank) with per-row change-rank `Select` (→ `CHANGE_USER_RANK`) and suspend control
    - Suspend → `ConfirmationDialog` → `SUSPEND_USER` (role → `read_only`), reflected in the row; cancel leaves role unchanged
    - Non-admin → access-restricted message with no table/controls; Loading_Skeleton while loading
    - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8, 18.9, 18.10, 20.6_

  - [ ]* 22.3 Write component tests for Admin hub and Users
    - Test the four sub-menus for admin, non-admin messages, change-rank reflecting in the row, and suspend confirm/cancel flows
    - _Requirements: 17.1, 17.4, 18.7, 18.8, 18.9, 18.10_

- [x] 23. Implement the Settings page (`/settings`)
  - [x] 23.1 Build the Settings page
    - Add `page.tsx`, `loading.tsx`, `error.tsx`; render the email opt-out `Switch` reflecting current preference; change → `SET_EMAIL_OPT_OUT` + "preference saved" toast within 1s
    - Load failure → generic error + disabled toggle until data loads; Loading_Skeleton while loading
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6, 20.1_

  - [ ]* 23.2 Write component tests for the Settings page
    - Test toggle reflecting/saving preference with confirmation toast and the load-failure disabled state
    - _Requirements: 19.2, 19.4, 19.5_

- [x] 24. Integration, conformance, and build verification
  - [x] 24.1 Wire final integration and seed-to-store hydration
    - Confirm `AppStoreProvider` is mounted at the root and every page reads/writes the store through hooks/selectors; confirm `loading.tsx`/`error.tsx` exist on every authenticated route
    - Resolve any remaining wiring so there is no orphaned code
    - _Requirements: 1.6, 1.10, 20.1, 20.2_

  - [ ]* 24.2 Write the no-real-network-call integration test
    - Render representative pages with `fetch` (and any Supabase client) spied/forbidden and assert it is never invoked during render
    - _Requirements: 1.9_

  - [ ]* 24.3 Add scaffolding and Anti AI Slop conformance checks
    - Assert Next.js version range, `tsconfig` strictness, ESLint `no-explicit-any`, presence of required ShadCN components and `/lib/mock` modules
    - Add static guards against emoji in JSX and `shadow-xl`/`shadow-2xl`, and an icon-source check (lucide-react only)
    - _Requirements: 1.1, 1.5, 1.6, 1.8, 21.1, 21.2, 21.6_

  - [x] 24.4 Run the production build and resolve any errors
    - Execute the production build (`next build`) and ensure it completes with zero TypeScript type errors and zero build errors
    - _Requirements: 1.11_

- [x] 25. Final checkpoint - ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional test sub-tasks and can be skipped for a faster MVP; core implementation tasks are never optional.
- The design uses TypeScript throughout (not pseudocode), so all implementation tasks are in TypeScript.
- Each of the 28 correctness properties maps to exactly one property-based test (fast-check, ≥100 iterations), placed close to the pure function it validates to catch errors early. Property numbers and validated requirement clauses are annotated on each property sub-task.
- Each task references specific requirement sub-clauses for traceability; checkpoints provide incremental validation.
- This is a strictly frontend-only build: there is no `/app/actions/` directory and no real network/Supabase calls; all mutations are client dispatches against the in-session store (documented deviation justified by Requirement 1.9).

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "2.1", "2.2"] },
    { "id": 2, "tasks": ["3.1", "4.1", "4.5", "5.1", "5.3", "5.7", "7.1"] },
    { "id": 3, "tasks": ["3.2", "4.2", "4.3", "4.4", "4.6", "5.2", "5.4", "5.5", "5.6", "5.8", "5.9", "5.10", "5.11", "6.1", "7.2", "7.3", "7.4", "8.1"] },
    { "id": 4, "tasks": ["6.2", "6.3", "6.4", "6.5", "6.6", "6.7", "8.2", "8.3", "8.5", "8.6", "8.7", "8.8", "8.9"] },
    { "id": 5, "tasks": ["8.4", "10.1", "11.1", "12.1"] },
    { "id": 6, "tasks": ["10.2", "11.2", "12.2"] },
    { "id": 7, "tasks": ["12.3", "14.1", "15.1", "15.2", "16.1", "17.1", "19.1", "19.2", "20.1", "21.1", "22.1", "22.2", "23.1"] },
    { "id": 8, "tasks": ["17.2", "14.2", "15.3", "16.2", "19.3", "20.2", "21.2", "22.3", "23.2"] },
    { "id": 9, "tasks": ["17.3", "24.1"] },
    { "id": 10, "tasks": ["24.2", "24.3"] },
    { "id": 11, "tasks": ["24.4"] }
  ]
}
```
