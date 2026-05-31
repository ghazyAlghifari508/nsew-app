# Design Document

## Overview

This document describes the technical design for the **NSEW Phase 2 Frontend** — a strictly frontend-only Next.js 14 (App Router) application built with TypeScript, TailwindCSS, and ShadCN UI. It implements every screen and interaction in the PRD against an in-session mock data store, with no backend, no Supabase, and no real network API calls (Requirement 1).

The central design problem is reconciling three forces:

1. **Server Components by default** (AGENTS.md, Vercel/React best practices) — minimize client JavaScript and use `loading.tsx` / `error.tsx` per route segment.
2. **In-session mutability with no persistence** — adding logs/comments, marking notifications read, suspending users, toggling preferences, and deleting notes must be visible across the running session but must not persist or call a backend (Requirements 6, 8, 9, 14, 16, 18, 19).
3. **Role-driven UI** — almost every page renders differently based on `Active_Role`, which an Admin can override at runtime via the Role_Preview_Switcher (Requirements 4, 5, 10, 12, 14, 17, 18).

The resolution is a **hybrid Server/Client architecture**: route segments are Server Components that own the static shell and the universal states (`loading.tsx`, `error.tsx`, empty-state composition), while a small set of **Client Component islands** handle interactivity and read/write the in-session store. Because mutable per-session state cannot live in a Server Component without a backend, the mock data store and the `Active_Role` live in a client-side React Context provider (`AppStoreProvider`) mounted once in the root layout. This satisfies "Server Components by default, `"use client"` only where needed" while enabling in-session mutation (research: a `"use client"` Context provider can wrap a Server Component root layout — [Vercel](https://vercel.com/kb/guide/react-context-state-management-nextjs); content rephrased for compliance).

### Design Principles

- **Pure logic is separated from rendering.** Permissions, visibility resolution, search, filtering, sorting, and store mutations are pure functions in `/lib`, independently testable (and the basis for the Correctness Properties below). Components stay thin.
- **The store is the single source of truth for the session.** Static modules under `/lib/mock/` seed a working copy held in Context. Mutations operate on the working copy only; reloading the app resets to the seed (no persistence beyond session, per the Introduction).
- **Role checks are UI simulation, not security.** Per the requirements Security Note, `RoleGuard` and Read-Only handling hide/disable UI only. No RLS/JWT/API validation exists in this build.
- **Anti AI Slop is a hard constraint** (Requirement 21): a disciplined palette, lucide-react icons only, no SaaS hero on internal pages, no decorative multi-hue gradients, no `shadow-xl`/`shadow-2xl` defaults.

## Architecture

### High-Level Architecture

```mermaid
flowchart TD
    subgraph Static["Static Seed (/lib/mock)"]
        M1[users.ts]
        M2[logs.ts]
        M3[comments.ts]
        M4[books.ts]
        M5[notifications.ts]
        M6[tags.ts]
    end

    subgraph Client["Client Islands ('use client')"]
        Store[AppStoreProvider\nreducer + Context]
        Hooks[useSession / useStore selectors]
        Interactive[Filters, Forms, RolePreviewSwitcher,\nGraph, Dialogs, Toggles]
    end

    subgraph Server["Server Components (App Router)"]
        Layout[Root Layout]
        Segments[Route Segments\npage.tsx / loading.tsx / error.tsx]
    end

    subgraph Pure["Pure Logic (/lib)"]
        Perm[permissions.ts]
        Vis[visibility.ts]
        Search[search.ts]
        Filt[filters.ts]
        Sort[sorting.ts]
        Reducer[store/reducer.ts]
    end

    Static -->|seed once| Store
    Layout --> Store
    Layout --> Segments
    Segments --> Interactive
    Interactive --> Hooks --> Store
    Store --> Reducer
    Interactive --> Perm & Vis & Search & Filt & Sort
    Reducer --> Perm & Vis
```

### Rendering Strategy (Server vs Client)

| Concern | Component type | Rationale |
| --- | --- | --- |
| Root layout, route segment shells | Server Component | Default; no interactivity. Hosts `loading.tsx` / `error.tsx` (Requirement 20.1, 20.2). |
| `AppStoreProvider`, `SessionProvider` | Client (`"use client"`) | Holds mutable in-session state and `Active_Role`; uses `useReducer`. |
| Sidebar/Header, RolePreviewSwitcher, Mobile Sheet nav | Client | Read `Active_Role`, handle clicks, manage Sheet open state (Requirements 2, 4). |
| Filters, forms, comment box, toggles, dialogs | Client | Event handlers, `react-hook-form`, controlled inputs (Requirements 7–10, 13–19). |
| Graph (Recharts) | Client (via `next/dynamic`, `ssr: false`) | Recharts depends on browser layout; lazy-loaded to reduce client JS (Requirement 11). |
| Lists/detail content presentation | Server-rendered markup where possible, hydrated by client islands for interaction | Keeps client JS minimal. |

Because the in-session store is client state, pages that read store data render their data-driven regions inside client islands. Route segments still provide `loading.tsx` and `error.tsx` so the universal states are real route-level boundaries, not ad-hoc spinners (Requirement 20.1–20.2). The seed-to-store hydration is synchronous on mount; a short artificial "loading" phase per data region drives `Loading_Skeleton` so skeleton/empty/error states are demonstrable (Requirements 6.10, 7.9, 8.7, 13.8, 14.9, 15.5, 16.5, 18.5, 19.6).

### Routing Map

| Route | Segment files | Primary requirements |
| --- | --- | --- |
| `/login` | `page.tsx` | R3 |
| `/dashboard` | `page.tsx`, `loading.tsx`, `error.tsx` | R6 |
| `/logs` | `page.tsx`, `loading.tsx`, `error.tsx` | R7 |
| `/logs/[id]` | `page.tsx`, `loading.tsx`, `error.tsx` | R8 |
| `/logs/new` | `page.tsx`, `loading.tsx`, `error.tsx` | R9, R10 |
| `/graph` | `page.tsx`, `loading.tsx`, `error.tsx` | R11, R12 |
| `/library` | `page.tsx`, `loading.tsx`, `error.tsx` | R13 |
| `/library/[id]` | `page.tsx`, `loading.tsx`, `error.tsx` | R14 |
| `/members` | `page.tsx`, `loading.tsx`, `error.tsx` | R15 |
| `/notifications` | `page.tsx`, `loading.tsx`, `error.tsx` | R16 |
| `/admin` | `page.tsx`, `loading.tsx`, `error.tsx` | R17 |
| `/admin/users` | `page.tsx`, `loading.tsx`, `error.tsx` | R18 |
| `/settings` | `page.tsx`, `loading.tsx`, `error.tsx` | R19 |

The authenticated routes are grouped under an `(app)` route group whose layout renders the navigation chrome; `/login` lives outside it so no navigation renders while signed out (Requirements 2.1, 2.9).

### Project / Folder Structure

```
/app
  layout.tsx                      # Root layout: <AppStoreProvider> wrapper, fonts, <Toaster/>
  globals.css
  /login
    page.tsx
  /(app)                          # authenticated route group
    layout.tsx                    # Sidebar + Header + mobile Sheet (client chrome)
    /dashboard      (page/loading/error.tsx + components/)
    /logs           (page/loading/error.tsx + components/)
      /[id]         (page/loading/error.tsx + components/)
      /new          (page/loading/error.tsx + components/)
    /graph          (page/loading/error.tsx + components/)
    /library        (page/loading/error.tsx + components/)
      /[id]         (page/loading/error.tsx + components/)
    /members        (page/loading/error.tsx + components/)
    /notifications  (page/loading/error.tsx + components/)
    /admin          (page/loading/error.tsx + components/)
      /users        (page/loading/error.tsx + components/)
    /settings       (page/loading/error.tsx + components/)
/components
  /ui                             # ShadCN generated components
  /shared                         # Sidebar, Header, RolePreviewSwitcher, RoleGuard,
                                  # LoadingSkeleton, EmptyState, ErrorState, ConfirmationDialog,
                                  # PreviewBanner, PageHeader
/lib
  /mock                           # logs.ts, users.ts, books.ts, comments.ts, notifications.ts, tags.ts
  /store                          # AppStoreProvider.tsx, reducer.ts, actions.ts, selectors.ts
  permissions.ts
  visibility.ts
  search.ts
  filters.ts
  sorting.ts
  utils.ts                        # cn(), formatting helpers
/types                            # index.ts (Core_Entity types + UI extensions)
```

This honors AGENTS.md: shared components in `/components/shared/`, page-specific components inside their route folder, types in `/types/`, mock data in `/lib/mock/`. There is no `/app/actions/` directory because the build performs no server mutations; all mutations are client dispatches against the store (documented deviation justified by the frontend-only scope, Requirement 1.9).

## Components and Interfaces

### State Management: `AppStoreProvider`

A single client provider owns the session. It uses `useReducer` over a typed reducer (pure, in `/lib/store/reducer.ts`) and exposes typed hooks. Splitting into two contexts (auth/role vs entity data) is rejected: every mutation can affect role-dependent rendering, and a single reducer keeps invariants in one place. Selectors memoize derived lists to avoid prop-drilling beyond two levels (AGENTS.md).

```typescript
interface AppState {
  users: User[];
  logs: Log[];
  comments: Comment[];
  books: Book[];
  bookNotes: BookNote[];
  notifications: Notification[];
  tags: Tag[];
  announcements: Announcement[];
  currentUserId: string | null;     // null while signed out
  previewRole: Role | null;          // Admin "View As" override; null = no preview
  emailOptOut: Record<string, boolean>; // userId -> opted out of email (R19)
}

type AppAction =
  | { type: "LOGIN"; userId: string }
  | { type: "LOGOUT" }
  | { type: "SET_PREVIEW_ROLE"; role: Role }
  | { type: "CLEAR_PREVIEW_ROLE" }
  | { type: "ADD_LOG"; log: Log; logTagIds: string[] }
  | { type: "ADD_COMMENT"; comment: Comment }
  | { type: "MARK_NOTIFICATION_READ"; notificationId: string }
  | { type: "DELETE_ANNOUNCEMENT"; announcementId: string }
  | { type: "TOGGLE_PIN_ANNOUNCEMENT"; announcementId: string }
  | { type: "DELETE_NOTE"; noteId: string }
  | { type: "CHANGE_USER_RANK"; userId: string; rank: MemberRank }
  | { type: "SUSPEND_USER"; userId: string }
  | { type: "SET_EMAIL_OPT_OUT"; userId: string; optOut: boolean };

// Hooks exposed by the provider:
function useSession(): {
  currentUser: User | null;
  signedInRole: Role | null;
  activeRole: Role | null;          // previewRole ?? signedInRole
  isPreviewing: boolean;            // previewRole !== null && previewRole !== signedInRole
};
function useStore(): { state: AppState; dispatch: Dispatch<AppAction> };
```

`activeRole` derivation (Requirement 4.2): `previewRole ?? signedInRole`. The Role_Preview_Switcher only renders when `signedInRole === "admin"` (Requirements 4.3, 4.8).

### Shared Components

| Component | Type | Responsibility | Requirements |
| --- | --- | --- | --- |
| `RoleGuard` | Client | Renders children only if `activeRole ∈ allowedRoles`; otherwise renders `fallback` (or nothing). | 4.6, 4.7, 5, 12.6, 14.4–14.5, 17, 18 |
| `Sidebar` | Client | Persistent left nav; shows user name + role/rank; active-state styling; admin link gated. | 2.2–2.4, 2.11, 2.12 |
| `Header` | Client | Top bar; hosts `RolePreviewSwitcher` and mobile Sheet trigger. | 2.5, 4.3 |
| `RolePreviewSwitcher` | Client | Admin-only Select of the six roles + "Exit preview". | 4.3–4.5, 4.8, 4.10 |
| `PreviewBanner` | Client | Persistent indicator shown while `isPreviewing`. | 4.9 |
| `MobileNav` | Client | ShadCN Sheet replicating sidebar links < 768px. | 2.5, 2.10 |
| `LoadingSkeleton` | Server/Client | Layout-mirroring ShadCN Skeleton blocks. | 20.1 |
| `EmptyState` | Server | Friendly message + icon (lucide) + suggested action. | 20.3 |
| `ErrorState` | Client | Used by `error.tsx`; message + retry (`reset()`). | 20.2 |
| `ConfirmationDialog` | Client | ShadCN Dialog gate for destructive actions. | 20.6, 20.8, 20.9 |
| `PageHeader` | Server | Consistent page title block (no SaaS hero). | 21.4 |

### RoleGuard Interface

```typescript
interface RoleGuardProps {
  allowedRoles: readonly Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;   // rendered when not permitted; default: null
  mode?: "hide" | "disable";    // "disable" wraps controls non-interactively (R5.1)
}
```

`RoleGuard` delegates the decision to the pure predicate `isRolePermitted(activeRole, allowedRoles)` in `/lib/permissions.ts`, so the rule is unit/property-tested independently of React.

### Permissions Module (`/lib/permissions.ts`)

```typescript
function isRolePermitted(active: Role, allowed: readonly Role[]): boolean;
function canInteract(active: Role): boolean;            // false iff active === "read_only" (R5)
function canAccessAdmin(active: Role): boolean;         // active === "admin" (R2.4, R17, R18)
function canManageAnnouncements(active: Role): boolean; // admin | teacher | senior_member (R6.3)
function canManageNotes(active: Role): boolean;         // admin | teacher | senior_member (R14.4)
function canShowRolePreview(signedIn: Role): boolean;   // signedIn === "admin" (R4.3, R4.8)
function hasGraphReviewControls(active: Role): boolean; // teacher | admin (R12.1, R12.6)
function canManageAnonymousOption(active: Role): "hidden" | "offered"; // teacher hidden; S/I/M offered (R9.6, R9.7)
```

### Visibility Module (`/lib/visibility.ts`)

```typescript
type VisibilityOption =
  | "teacher_only"
  | "teacher_senior"
  | "teacher_intermediate"
  | "teacher_senior_intermediate"
  | "public";

interface VisibilityChoice { value: VisibilityOption; label: string; }

// Ordered most-restrictive-first; label text matches PRD 4.6 / Requirement 10 per role.
function resolveVisibilityOptions(role: Role): VisibilityChoice[];
function defaultVisibility(role: Role): VisibilityOption;           // first (most restrictive) -> "teacher_only" (R10.6)
function classifyGraphVisibility(v: VisibilityOption): "public" | "only_teacher"; // public iff v === "public" (R11.5)
```

The exact per-role option sets implement Requirement 10.1–10.4. `read_only`, `admin` are not authoring roles for new logs; if the New_Log_Page renders under those active roles, the visibility control follows the Read-Only rules (R5) and the author-tier fallback, documented in the New_Log_Page section.

### Search Module (`/lib/search.ts`)

```typescript
function normalizeQuery(q: string): string;                 // trims leading/trailing whitespace (R15.3)
function matchesSubstring(haystack: string, query: string): boolean; // case-insensitive contains (Substring_Search)
function filterBooksByTitle(books: Book[], q: string): Book[];        // R13.2, R13.4, R13.10
function filterMembersByUsername(users: User[], q: string): User[];   // R15.2–R15.4
```

`matchesSubstring` mirrors Phase 1 `ILIKE '%keyword%'` semantics (Tech Stack 1.9): an empty/whitespace-only query matches everything.

### Filters Module (`/lib/filters.ts`)

```typescript
interface LogListFilter { logType: LogType | "all"; visibility: VisibilityOption | "all"; }
function filterLogs(logs: Log[], f: LogListFilter): Log[];   // AND of both filters (R7.4–R7.6)

interface GraphFilter {
  logType: LogType | "all";
  graphVisibility: "all" | "public" | "only_teacher";
  memberIds: string[] | "all";        // R12.1, R12.3
  dateRange: { start: string; end: string } | null; // inclusive both ends (R12.4)
}
function filterGraphNodes(logs: Log[], f: GraphFilter): Log[]; // AND of all active filters (R11.6–R11.7, R12.3–R12.4)
function isValidDateRange(start: string, end: string): boolean; // start <= end (R12.8)
```

### Sorting Module (`/lib/sorting.ts`)

```typescript
function sortAnnouncements(a: Announcement[]): Announcement[];          // pinned first, then created_at desc (R6.2)
function recentPublicLogs(logs: Log[], currentUserId: string, limit = 5): Log[]; // others' public, date desc (R6.5)
function logsByLatestComment(logs: Log[], comments: Comment[], limit = 5): Log[]; // by most recent comment desc (R6.6)
function sortNotesByDateDesc(notes: BookNote[]): BookNote[];           // created_at desc (R14.2)
function sortNotificationsDesc(n: Notification[]): Notification[];     // created_at desc (R16.1)
```

### Page Component Designs

Each page is a Server Component segment (`page.tsx`) composing a client island for interactivity. `loading.tsx`, `error.tsx`, and `EmptyState` are present on every authenticated route (Requirement 20).

- **Login (`/login`, R3).** Client form using `react-hook-form` + Zod (`loginSchema`: email required, valid format, ≤254 chars; password required, ≤128 chars). On valid submit, looks up the user in the seed; on match dispatches `LOGIN` and `router.push("/dashboard")` (≤2s); on no match stays, retains email, shows "email or password is incorrect". No navigation chrome renders here (R2.9).

- **Root authenticated layout (`(app)/layout.tsx`, R2).** Renders `Sidebar` (desktop) + `Header` (with mobile Sheet trigger and, for admins, `RolePreviewSwitcher`). Shows display name + role/rank. Admin nav link gated by `canAccessAdmin(activeRole)`. `PreviewBanner` shows while previewing. If `currentUser` is null, redirects to `/login` (UI-only guard, not security).

- **Dashboard (`/dashboard`, R6).** Greeting by display name (fallback username). Announcements via `sortAnnouncements`, pin/take-down controls gated by `canManageAnnouncements`; take-down opens `ConfirmationDialog` → `DELETE_ANNOUNCEMENT`. "Recent public logs" (≤5, others only) and "active discussions" (≤5 by latest comment). Skeleton while loading; empty states per section. Layout uses a two-region editorial layout (primary feed + aside), explicitly not a generic 3-column card grid (R21).

- **Logs list (`/logs`, R7).** Current user's logs; two ShadCN `Select` filters (Log_Type, visibility). Visibility filter options are the distinct visibilities present in the user's logs plus "All". Filtering via `filterLogs`. Row click → `/logs/[id]`. Skeleton/empty handled.

- **Log detail (`/logs/[id]`, R8).** Shows type, content, visibility, tags, author (or "Anonymous" when `is_anonymous`). Not-found id → not-found `EmptyState` (no content/thread). Comment thread from store. Comment box (`commentSchema`: 1–1000 chars, non-whitespace) shown only when `canInteract(activeRole)`. Submit → `ADD_COMMENT`, appended to thread.

- **New log (`/logs/new`, R9, R10).** `react-hook-form` + Zod (`newLogSchema`: log_type required; content required, non-whitespace, ≤5000; visibility required; tags optional, ≤10, each 1–30 chars; anonymous optional). Visibility `Select` populated by `resolveVisibilityOptions(activeRole)`, defaulting to `defaultVisibility` (most restrictive). Anonymous option hidden for teacher, offered for S/I/M (R9.6–9.7). When `activeRole` changes, options + default reset (R10.7). On valid submit → `ADD_LOG` then `router.push("/logs")`. Under `read_only`, controls disabled + view-only message; submission blocked (R5.3, R5.5).

- **Graph (`/graph`, R11, R12).** See "Graph Approach" below. Recharts `ScatterChart`; nodes clickable → `/logs/[id]`. Base filters (Log_Type, visibility public/only-teacher). Teacher/Admin extra controls (member multi-select, date range, export-to-PDF stub) gated by `hasGraphReviewControls`. Invalid date range shows inline message and retains prior nodes (R12.8). Export performs nothing (R12.9). Skeleton/empty per R11.8–11.9, R12.7.

- **Library (`/library`, R13).** Catalog; title `Substring_Search` + Tag filter (default all). `filterBooksByTitle` ∩ tag filter. Card/list click → `/library/[id]`; invalid book shows "unavailable" message and retains query/filter. Skeleton/empty handled. Not a default 3-col card grid; uses a list-forward catalog layout (R21).

- **Book detail (`/library/[id]`, R14).** Title, description, tags; notes sorted desc with creation dates; download control labeled by file format (no real download). Note CRUD controls gated by `canManageNotes`. Delete → `ConfirmationDialog` → `DELETE_NOTE` + success toast; cancel retains note. Not-found id → not-found `EmptyState`, falling back to `error.tsx` if it fails to render. Notes empty state when none. Attachment reference shown when present.

- **Members (`/members`, R15).** All members (username + rank). Search (≤100 chars) via `filterMembersByUsername` (trims, case-insensitive). Empty term → all members. Skeleton/empty handled.

- **Notifications (`/notifications`, R16).** Current user's notifications, newest first; each shows type, reference, timestamp, and a persistent unread indicator on unread items. Clicking an unread item → `MARK_NOTIFICATION_READ` (indicator removed ≤1s, no reload). Skeleton/empty/error states handled.

- **Admin hub (`/admin`, R17).** Exactly four sub-menus (User Management, Announcement Management, Content Moderation, Activity Monitor) when `activeRole === "admin"`; otherwise an "administrator privileges required" message and no sub-menus. If any sub-menu is missing, show "hub unavailable" and no partial set. User Management navigates to `/admin/users`.

- **Admin users (`/admin/users`, R18).** Table (username, role, rank) with per-row change-rank `Select` and suspend control. Suspend → `ConfirmationDialog` → `SUSPEND_USER` (role → `read_only`). Change-rank → `CHANGE_USER_RANK`. Access-restricted message when not admin. Skeleton while loading.

- **Settings (`/settings`, R19).** Email opt-out `Switch` reflecting current preference; change → `SET_EMAIL_OPT_OUT` + "preference saved" toast ≤1s. Load failure → generic error + disabled toggle. Skeleton while loading.

### Graph Approach

The graph uses **Recharts `ScatterChart`** with a single `Scatter` series of 15–20 points, one per log (Requirement 11.1–11.2). Each datum carries the log's `id`. Node interactivity uses Recharts' `onClick` on the `Scatter` (confirmed supported — [Recharts Scatter API](https://recharts.github.io/en-US/api/Scatter/)); the handler reads the datum's `id` and calls `router.push('/logs/${id}')`.

**Decision — navigate vs. modal:** Requirement 11.3 specifies navigation to `/logs/[id]`. We follow the requirement and navigate, rather than opening a modal. Rationale: (1) it matches the requirement and the PRD's "open log detail"; (2) it reuses the existing Log_Detail route, its `loading.tsx`/`error.tsx`, and deep-linkability with no duplicated detail UI; (3) navigation failure has a defined fallback (R11.10: show error, remain on graph, retain nodes), which is simpler to guarantee than modal state recovery. A modal is therefore **not** used.

- Node position encodes meaning intentionally (not decorative): X = `log_date`, Y = `log_type` band, so the scatter reads as a timeline-by-type rather than random dots (supports the "intentional design" standard, R21).
- Color encodes `log_type` from the limited palette (≤3 hues + neutral), not a per-status rainbow (R21.3).
- The component is loaded with `next/dynamic({ ssr: false })` to keep Recharts out of the server bundle and reduce client JS (AGENTS.md performance).
- Filtering is applied to the data array via `filterGraphNodes` before it reaches Recharts, so empty results deterministically trigger the `EmptyState` (R11.9, R12.7).

### Search / Filter Approach

All search and filtering is pure and in-memory against the store (no network, R1.9):

- **Substring_Search** (`matchesSubstring`) lowercases both sides and uses `String.includes`, after trimming the query — mirroring `ILIKE '%keyword%'` (Tech Stack 1.9). Whitespace-only queries are treated as empty and match all (R13.10, R15.4).
- **Composite filters** combine with logical AND. `filterLogs` and `filterGraphNodes` apply each active dimension independently so selecting "All"/"all" on one axis removes only that constraint (R7.4–7.6, R11.6–11.7).
- **Date range** is inclusive of both endpoints; invalid ranges (`start > end`) are rejected by `isValidDateRange` and never applied (R12.4, R12.8).

### Universal States

- **Loading:** every authenticated route ships a `loading.tsx` rendering a content-mirroring `LoadingSkeleton` (R20.1). Client data regions also show skeletons during the brief seed-hydration phase.
- **Error:** every authenticated route ships an `error.tsx` (Client Component) rendering `ErrorState` with a message and a retry control wired to the boundary's `reset()` (R20.2).
- **Empty:** list/detail pages render `EmptyState` with an explanatory message + suggested action when no data matches (R20.3). Not-found detail pages render a not-found `EmptyState` (R8.6, R14.7).

### Form Validation Approach

All forms use **`react-hook-form` + `@hookform/resolvers/zod`** with a Zod schema per form (R20.4). Validation runs on submit (and `onChange` after first submit) and blocks submission while any field is invalid (R20.7). Inline messages render adjacent to each field via ShadCN `Form`/`FormMessage`, identifying the violated rule (R20.5). Schemas: `loginSchema`, `newLogSchema`, `commentSchema`. Validation predicates (e.g., non-whitespace content, length bounds) are exported as pure helpers so they are property-testable independent of the form runtime.

### Design System / Theming (Anti AI Slop, R21)

- **Palette:** one primary brand hue, one supporting accent, one semantic destructive hue, plus a single neutral gray ramp — at most three hues + neutral (R21.3). Defined as CSS variables in `globals.css` consumed by the Tailwind/ShadCN theme. Badges/status indicators draw from this fixed set, never a per-status rainbow.
- **Typography:** `next/font` (no external CDN). Disciplined scale: a body size and a small set of heading sizes; no `text-6xl`/`text-7xl` decoration; no centered hero heading ≥ `text-4xl` with a centered CTA on internal pages (R21.4).
- **Spacing & layout:** consistent 4/8px spacing scale and a shared `PageHeader`; intentional layouts (editorial dashboard, list-forward catalog, data table for admin) rather than a default 3-column card grid.
- **Elevation:** flat by default; at most medium elevation; never `shadow-xl`/`shadow-2xl` as decoration (R21.6). No multi-hue decorative gradients (R21.5).
- **Icons:** lucide-react only; elements may have no icon; never emoji (R21.1, R21.2).
- **Responsive:** mobile-first; navigation collapses to a Sheet below 768px (R2.5); no horizontal scroll from 320–1920px (R2.8); `next/link` and `next/image` throughout (R2.6, R2.7).

## Data Models

All Core_Entity types live in `/types/index.ts` and mirror the Tech Stack 1.11 schemas exactly for the listed fields. UI-only fields required by the requirements (e.g., `username`, `display_name`, `status`, `is_pinned`) are added as clearly-commented **UI extensions** that do not conflict with the future Supabase schema. No `any` is used anywhere (R1.8).

```typescript
// ---- Roles & ranks ----
type Role =
  | "admin" | "teacher" | "senior_member"
  | "intermediate_member" | "member" | "read_only";

// Member belt rank used by the admin change-rank control (R18). For member-tier
// roles, role and rank align; rank is the human-facing belt label.
type MemberRank = "senior_member" | "intermediate_member" | "member";

type LogType = "experience" | "insight" | "knowledge" | "question";
type LogStatus = "draft" | "submitted";        // UI extension (Glossary: Log_Status)
type NotificationType =
  | "log_submitted_for_review" | "new_comment" | "mention" | "new_announcement"; // R16.2

// ---- users (Tech Stack 1.11: id, email, role, created_at) ----
interface User {
  id: string;
  email: string;
  role: Role;
  created_at: string;          // ISO 8601
  // UI extensions:
  username: string;            // R2.2, R15.1, R18.1
  display_name?: string;       // R6.1 (greeting; falls back to username)
  rank: MemberRank | null;     // R15.1, R18.1 (null for admin/teacher/read_only)
}

// ---- logs (Tech Stack 1.11) ----
interface Log {
  id: string;
  user_id: string;
  log_type: LogType;
  description: string;         // the log's content (R8.1, R9.1)
  log_date: string;            // ISO date (graph X axis, date-range filter)
  visibility: VisibilityOption;
  is_anonymous: boolean;       // R8.2, R9.7
  created_at: string;
  // UI extension:
  status: LogStatus;           // draft logs are private (PRD section 3)
}

// ---- comments (Tech Stack 1.11) ----
interface Comment {
  id: string;
  log_id: string;
  user_id: string;
  content: string;             // 1..1000 chars (R8.4, R8.8, R8.9)
  created_at: string;
}

// ---- books (Tech Stack 1.11) ----
type BookFormat = "pdf" | "epub" | "chm" | "htm";    // PRD 4.9
interface Book {
  id: string;
  title: string;
  description: string;
  file_url: string;
  uploaded_by: string;         // user id
  created_at: string;
  // UI extension:
  file_format: BookFormat;     // R14.3 download label
}

// ---- book_notes (Tech Stack 1.11) ----
type AttachmentFormat = "png" | "jpg" | "pdf";       // PRD 4.9
interface BookNote {
  id: string;
  book_id: string;
  author_id: string;
  content: string;
  attachment_url: string | null;     // R14.13
  created_at: string;                 // R14.2 (shown per note)
  // UI extension:
  attachment_format?: AttachmentFormat;
}

// ---- notifications (Tech Stack 1.11) ----
interface Notification {
  id: string;
  user_id: string;             // recipient
  type: NotificationType;
  reference_id: string;        // related entity (R16.2)
  is_read: boolean;            // R16.3, R16.4
  created_at: string;
}

// ---- tags (Tech Stack 1.11: tags, log_tags, book_tags) ----
interface Tag { id: string; name: string; }          // PRD 4.12
interface LogTag { log_id: string; tag_id: string; }
interface BookTag { book_id: string; tag_id: string; }

// ---- UI-only extension entities (not in Tech Stack 1.11) ----
// Announcement is required by PRD 4.7 / Requirement 6 but has no core table;
// modeled as a UI extension for this frontend-only build.
interface Announcement {
  id: string;
  content: string;
  author_id: string;
  is_pinned: boolean;          // R6.2, R6.3
  created_at: string;          // ordering within group (R6.2)
}
```

### Mock Data Seeds (`/lib/mock`)

Each module exports a typed array seeding the store. Volumes are chosen to exercise the requirements: ≥ enough users to cover all six roles and the member ranks; **15–20 logs** to satisfy the graph (R11.1); logs spanning all four `Log_Type`s and multiple visibilities; comments across several logs (for "active discussions", R6.6); books across formats with and without notes (R14.10); notifications of all four types including read and unread (R16.3); a tag set (PRD 4.12 examples) with `log_tags`/`book_tags`; announcements with pinned and unpinned entries (R6.2).

### Entity Relationships

```mermaid
erDiagram
    User ||--o{ Log : authors
    User ||--o{ Comment : writes
    User ||--o{ BookNote : authors
    User ||--o{ Notification : receives
    User ||--o{ Announcement : posts
    Log ||--o{ Comment : has
    Log }o--o{ Tag : "log_tags"
    Book ||--o{ BookNote : has
    Book }o--o{ Tag : "book_tags"
    Book ||--|| User : "uploaded_by"
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Property-based testing applies to this build because, although it is frontend-only, its core decision logic is a set of **pure functions** in `/lib` — role permissions, visibility resolution, substring search, composite filtering, sorting/selection, the store reducer, and form-validation predicates. Each has universal "for all inputs" behavior worth verifying across many generated inputs. UI presentation, navigation, ShadCN wiring, scaffolding, and the "no real network call" constraint are covered by example/integration/smoke tests in the Testing Strategy instead. The properties below were derived from the prework and consolidated to remove redundancy (e.g., the many role-gating criteria reduce to the `isRolePermitted` membership property).

### Property 1: Role-guard membership

*For any* Active_Role and any set of permitted roles, a Role_Guard (and any feature it gates) renders its content **if and only if** the Active_Role is a member of the permitted set. This single rule governs the admin nav link (visible iff role is `admin`), announcement pin/take-down controls (admin/teacher/senior_member), book-note CRUD controls (admin/teacher/senior_member), the graph review controls (teacher/admin), and the New_Log anonymous option (offered to senior/intermediate/member, hidden for teacher).

**Validates: Requirements 2.4, 2.11, 4.6, 4.7, 6.3, 6.4, 9.6, 9.7, 12.6, 14.4, 14.5**

### Property 2: Read-Only cannot interact

*For any* Active_Role, interaction is permitted **if and only if** the role is not `read_only`; equivalently `canInteract(role)` is false exactly when `role === "read_only"`. This governs the log-creation control, the comment submission control, and the note create/edit/delete controls.

**Validates: Requirements 5.1, 5.4, 8.10**

### Property 3: Read-Only store immutability

*For any* store state and *any* mutating action, dispatching that action while the Active_Role is `read_only` returns a state equal to the input state (no log added, no comment added, no note/announcement removed, no rank/role/preference changed).

**Validates: Requirements 5.3, 5.6**

### Property 4: Active-role derivation and preview reset

*For any* signed-in role and *any* preview selection, the Active_Role equals `previewRole ?? signedInRole`; the previewing indicator is shown exactly when a preview role is set and differs from the signed-in role; and for any preview state, clearing the preview (exit) resets the Active_Role to the signed-in role.

**Validates: Requirements 4.2, 4.5, 4.9, 4.10**

### Property 5: Role-preview switcher visibility

*For any* signed-in role, the Role_Preview_Switcher is displayed **if and only if** the signed-in role is `admin`.

**Validates: Requirements 4.3, 4.8**

### Property 6: Visibility option sets per role

*For any* authoring Active_Role (`teacher`, `senior_member`, `intermediate_member`, `member`), `resolveVisibilityOptions(role)` returns exactly the option set defined for that role in Requirement 10 (no more, no fewer), ordered most-restrictive-first, and `defaultVisibility(role)` equals the first (most restrictive, "Teacher(s) only") option of that set. When the role changes, the recomputed options and default match the new role's set.

**Validates: Requirements 9.2, 10.1, 10.2, 10.3, 10.4, 10.6, 10.7**

### Property 7: Case-insensitive trimmed substring search

*For any* text value and *any* query string, `matchesSubstring` returns true **if and only if** the lower-cased text contains the trimmed, lower-cased query as a substring; consequently a query that is empty or only whitespace matches every item. This governs book-title search and member-username search.

**Validates: Requirements 13.2, 13.4, 13.5, 13.10, 15.2, 15.3, 15.4**

### Property 8: Logs-list composite filtering

*For any* list of logs and *any* combination of Log_Type and visibility filter selections, `filterLogs` returns exactly those logs that satisfy every active constraint, where selecting "All" on an axis imposes no constraint on that axis; every returned log satisfies all active constraints and no excluded log does.

**Validates: Requirements 7.1, 7.4, 7.5, 7.6**

### Property 9: Graph-node composite filtering

*For any* list of logs and *any* combination of Log_Type, graph-visibility (`all`/`public`/`only_teacher`), member-selection, and date-range filters, `filterGraphNodes` returns exactly those logs satisfying every active constraint (AND), with date bounds inclusive of both endpoints, an empty member selection yielding an empty result, and "all" on any axis imposing no constraint; the graph-visibility match uses `classifyGraphVisibility`.

**Validates: Requirements 11.5, 11.6, 11.7, 12.3, 12.4, 12.7**

### Property 10: Invalid date range is rejected

*For any* start and end date, `isValidDateRange(start, end)` is true **if and only if** start is on or before end; an invalid range (start after end) is never applied to the node filter.

**Validates: Requirements 12.8**

### Property 11: Graph node/log correspondence

*For any* set of logs after filtering, the rendered graph produces exactly one node per filtered log and each node carries that log's id, so the node set is in one-to-one correspondence with the filtered logs (and with no filters, the node count equals the total log count).

**Validates: Requirements 11.1, 11.2**

### Property 12: Append mutations add exactly the new entity

*For any* store state and *any* valid new log or new comment, dispatching the corresponding add action (while interaction is permitted) yields a state whose target collection contains exactly the previous items plus the new entity, with all previously present entities preserved and the new entity retrievable (a log appears in its author's list; a comment appears in its log's thread).

**Validates: Requirements 8.8, 9.8**

### Property 13: Targeted-remove mutations remove only the target

*For any* store state and *any* existing announcement id or note id, dispatching the corresponding delete action removes exactly that entity and preserves every other entity in the collection.

**Validates: Requirements 6.8, 14.11**

### Property 14: Targeted-field updates change only the target entity

*For any* store state and *any* existing target user/notification id, the update actions change exactly the intended field of exactly the targeted entity and leave all other entities and fields unchanged: `CHANGE_USER_RANK` sets only that user's rank; `SUSPEND_USER` sets only that user's role to `read_only`; `MARK_NOTIFICATION_READ` sets only that notification's `is_read` to true.

**Validates: Requirements 16.4, 18.8, 18.9**

### Property 15: Email-preference toggle is a faithful, idempotent setter

*For any* store state, user, and boolean value, `SET_EMAIL_OPT_OUT` makes that user's email-opt-out preference equal the given value (and only that user's), applying the same value twice yields the same state as applying it once (idempotence), and applying the two values in succession round-trips the preference.

**Validates: Requirements 19.3**

### Property 16: Announcement ordering

*For any* list of announcements, `sortAnnouncements` returns a permutation of the input in which every pinned announcement precedes every unpinned announcement, and within each group announcements are ordered by descending creation date.

**Validates: Requirements 6.2**

### Property 17: Bounded recent-public-log selection

*For any* set of logs and a current user id, `recentPublicLogs` returns at most 5 logs, each public and authored by someone other than the current user, ordered by descending posting date, and excludes any log that is non-public or authored by the current user.

**Validates: Requirements 6.5**

### Property 18: Bounded latest-comment selection

*For any* set of logs and comments, `logsByLatestComment` returns at most 5 logs ordered by descending timestamp of each log's most recent comment, and includes only logs that have at least one comment.

**Validates: Requirements 6.6**

### Property 19: Notes and notifications descending order

*For any* set of book notes, `sortNotesByDateDesc` returns a permutation ordered by descending creation date; and *for any* set of a user's notifications, `sortNotificationsDesc` returns a permutation ordered from most recent to oldest. (Used for R14.2 and R16.1 respectively.)

**Validates: Requirements 14.2, 16.1**

### Property 20: Per-user notification selection and unread indicator

*For any* set of notifications and a current user id, the Notifications_Page data set contains exactly the notifications whose recipient is the current user, and an unread indicator is present on a Notification_Item **if and only if** that item's `is_read` is false.

**Validates: Requirements 16.1, 16.3**

### Property 21: Author label and greeting derivation

*For any* log and its author, the displayed author label is "Anonymous" **if and only if** the log is marked anonymous, otherwise the author's name; and *for any* user, the dashboard greeting name is the user's display name when present, otherwise the username.

**Validates: Requirements 6.1, 8.2**

### Property 22: Logs-list visibility filter options

*For any* set of the current user's logs, the visibility filter option set equals exactly `{All}` together with each distinct visibility value present among those logs (no duplicates and no visibilities that are not present).

**Validates: Requirements 7.3**

### Property 23: Navigation active-state is exact and unique

*For any* current route among the navigation routes, exactly one navigation link carries the active-state style, and it is the link whose target equals the current route.

**Validates: Requirements 2.12**

### Property 24: Login credential matching

*For any* credentials, the login lookup returns a signed-in user **if and only if** some user record in the Mock_Data_Store matches both the (valid-format) email and the password; for any user in the store its own credentials resolve to that user, and any non-matching credentials resolve to no user.

**Validates: Requirements 3.5, 3.6**

### Property 25: Login form validation

*For any* email/password input pair, the login schema accepts the input **if and only if** the email is non-empty, of valid `local-part@domain` format, and at most 254 characters, and the password is non-empty and at most 128 characters; rejected inputs never produce a submit payload.

**Validates: Requirements 3.2, 3.3, 3.4, 20.7**

### Property 26: Comment validation

*For any* comment string, the comment schema accepts the input **if and only if** it contains at least one non-whitespace character and is at most 1000 characters; whitespace-only or over-length inputs are rejected and produce no submit payload while the entered text is retained.

**Validates: Requirements 8.4, 8.5, 8.9, 20.7**

### Property 27: New-log validation

*For any* new-log form input, the new-log schema accepts the input **if and only if** a Log_Type is selected, the content is non-whitespace and at most 5000 characters, a visibility value is selected, and the tag list has at most 10 tags each of length 1–30; any violation is rejected and produces no submit payload (and no log is added).

**Validates: Requirements 9.3, 9.4, 9.5, 9.9, 9.10, 9.11, 20.4, 20.7**

### Property 28: Destructive-cancel leaves data unchanged

*For any* store state and *any* destructive action (delete announcement, delete note, suspend user), cancelling or dismissing the Confirmation_Dialog produces, as a single atomic outcome, a state equal to the state before the action was initiated.

**Validates: Requirements 6.9, 14.12, 18.10, 20.8**

## Error Handling

Because there is no backend, "errors" are local: invalid input, missing entities, and render/boundary failures. The strategy keeps the in-session store consistent at all times.

| Scenario | Handling | Requirements |
| --- | --- | --- |
| Form validation failure | Zod + react-hook-form block submission; inline `FormMessage` per field identifies the violated rule; entered text retained; no store mutation. | 3.2–3.4, 8.5, 8.9, 9.3–9.5, 9.9–9.11, 20.4, 20.5, 20.7 |
| Login credential mismatch | Stay on `/login`, retain email, show "email or password is incorrect"; no session established. | 3.6 |
| Not-found log / book id | Render not-found `EmptyState`; do not render content/thread/notes/download; for book detail, fall back to route `error.tsx` if the not-found state itself fails to render. | 8.6, 14.7, 14.8 |
| Navigation failure (list row, graph node, library card) | Show an error message, remain on the current page, retain the current list/nodes/query; store untouched. | 7.8, 11.10, 13.7 |
| Route segment render/data failure | `error.tsx` boundary (Client Component) renders `ErrorState` with a message and a retry control wired to `reset()`. | 20.2 |
| Notifications retrieval failure | Show an error state; leave previously displayed notifications unchanged. | 16.7 |
| Settings preference load failure | Show generic error; disable the opt-out toggle until data loads. | 19.5 |
| Destructive action | `ConfirmationDialog` gates the mutation; cancel aborts atomically (no change); confirm proceeds. If the dialog cannot be shown, the mutation does not occur. | 6.7–6.9, 14.6, 14.11, 14.12, 18.4, 18.9, 18.10, 20.6, 20.8, 20.9 |
| Read-Only interaction attempt | Controls hidden/disabled; any mutating dispatch is a no-op (Property 3); store retained. | 5.1, 5.3, 5.4, 5.6 |
| Invalid graph date range | Inline validation message; invalid range not applied; previously rendered nodes retained. | 12.8 |
| Admin hub integrity | If any of the four sub-menus is missing, show "hub unavailable" and render none (all-or-nothing). | 17.5 |

Reducer guarantees: every action is pure and returns a new state object; unknown or disallowed actions (including any mutation while `read_only`) return the input state unchanged; mutations target exactly one entity and preserve all others (Properties 3, 12–15).

## Testing Strategy

A dual approach is used: **property-based tests** verify the universal properties of the pure logic layer, and **example / integration / smoke tests** cover UI presentation, navigation, scaffolding, and the architectural constraints that do not vary with input.

### Tooling

- **Test runner:** Vitest (fast, native TS/ESM, integrates with the Next.js/React ecosystem). Run in single-run mode (`vitest --run`) in CI.
- **Property-based testing:** **fast-check** (the standard PBT library for TypeScript). Property tests are not hand-rolled.
- **Component/UI tests:** React Testing Library for example-based rendering and interaction assertions; `next/navigation` mocked to assert navigation targets without a real router.

### Property-Based Tests

- Each of the 28 correctness properties is implemented as a **single** fast-check property test exercising the corresponding pure function(s) in `/lib` (`permissions.ts`, `visibility.ts`, `search.ts`, `filters.ts`, `sorting.ts`, `store/reducer.ts`, and the exported validation predicates).
- Each property test runs a **minimum of 100 iterations** (fast-check `numRuns: 100` or higher).
- Each test is tagged with a comment referencing its design property, using the format:
  `// Feature: nsew-phase2-frontend, Property {number}: {property_text}`
- Custom **arbitraries** generate domain values: roles, ranks, log types, visibility options, users, logs, comments, notes, notifications, announcements, tag sets, search queries (including whitespace-only and mixed-case), and date ranges (including inverted ranges for Property 10). Reducer properties generate `(state, action)` pairs, including mutations under a `read_only` active role for Property 3.

### Example-Based Unit Tests

Targeted examples for behavior that is not universal: login form field presence (3.1), the fixed filter option lists (7.2, 11.4), the four admin sub-menus (17.1), the role-specific UI messages (5.5, 17.4, 18.7, 19.1), download/export no-op stubs (12.9, 14.3), attachment rendering (14.13), and the not-found / empty edge cases (8.6, 13.7, 14.7, 14.10).

### Component / Interaction Tests

React Testing Library tests for: navigation chrome rendering while signed in vs. signed out (2.1, 2.9), mobile Sheet open/links (2.5, 2.10), Role_Preview_Switcher selecting a role and re-rendering role-dependent UI (4.4, 4.5), confirmation-dialog confirm/cancel flows wired to store mutations (6.7–6.9, 14.6, 18.4), notification click marking read in the UI (16.4), and settings toggle showing a confirmation toast (19.4). Loading and error route states (`loading.tsx` / `error.tsx`) are asserted per segment (20.1, 20.2).

### Integration / Smoke Tests

- **No real network calls (1.9):** a test that renders representative pages with `fetch` (and any Supabase client) spied/forbidden, asserting it is never invoked during render — 1–3 examples, not a property.
- **Scaffolding & build (1.1–1.6, 1.8, 1.10, 1.11):** Next.js version range assertion, `tsconfig` strictness, ESLint `no-explicit-any`, presence of required ShadCN components and `/lib/mock` modules, and a production `next build` completing with zero type/build errors (CI smoke gate).
- **Type-shape check (1.7):** an example/type-level test asserting seed objects for each Core_Entity contain the Tech Stack 1.11 fields.

### Anti AI Slop Checks (21.1–21.6)

These are design-conformance constraints rather than input-varying logic, verified by static checks and review: an ESLint/grep guard against emoji in JSX and against `shadow-xl`/`shadow-2xl`, an icon-source check (lucide-react only), and a design-review checklist for palette (≤3 hues + neutral), typography discipline, absence of an internal-page hero, and absence of decorative multi-hue gradients. Responsive no-horizontal-scroll (2.8) is verified by manual/visual testing across the 320–1920px range.

### Coverage Summary

| Layer | Approach | Representative requirements |
| --- | --- | --- |
| Permissions / roles | Property (1–5) | 2.4, 4.x, 5.x, 6.3, 9.6/9.7, 12.6, 14.4/14.5 |
| Visibility resolution | Property (6) | 9.2, 10.x |
| Search / filtering / sorting | Property (7–11, 16–22) | 6.2/6.5/6.6, 7.x, 11.x, 12.x, 13.x, 14.2, 15.x, 16.1/16.3 |
| Store reducer | Property (3, 12–15, 28) | 5.3/5.6, 6.8, 8.8, 9.8, 14.11, 16.4, 18.8/18.9, 19.3, 20.8 |
| Form validation | Property (25–27) | 3.x, 8.x, 9.x, 20.4/20.7 |
| Derivations | Property (21, 23, 24) | 2.12, 3.5/3.6, 6.1, 8.2 |
| UI presentation / nav / states | Example + Component | 2.x, 6.7–6.11, 7.7–7.10, 8.1/8.3, 11.3, 16.2/16.5–16.7, 17.x, 18.1–18.7, 19.x, 20.1–20.6/20.9 |
| Scaffolding / architecture / design | Smoke + Integration + Review | 1.x, 21.x |
