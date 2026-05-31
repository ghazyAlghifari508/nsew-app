# Requirements Document

## Introduction

This document defines the requirements for the **NSEW Phase 2 Frontend** — a frontend-only implementation of the Northern School of Esoteric Wisdom (NSEW) Phase 2 application. The application is built with Next.js 14 (App Router), TypeScript, TailwindCSS, and ShadCN UI.

This build is **strictly frontend-only**. There is no backend, no Supabase integration, and no real API calls. All data is sourced from static mock data files located in `/lib/mock/`, organized per domain (`logs.ts`, `users.ts`, `books.ts`, `comments.ts`, `notifications.ts`, `tags.ts`). Authentication, role state, and "Preview as role" behavior are all simulated against mock data.

The goal is to deliver every screen and interaction described in the PRD as a navigable, polished, professional internal application that adheres to the Anti AI Slop design constraints in AGENTS.md. Where the PRD describes backend behavior (persistence, email delivery, file storage), this build presents the corresponding UI affordances (forms, buttons, lists) operating against in-memory mock data, with no persistence guarantees beyond the current session.

The Next.js project does not yet exist and must be created from scratch, including installing and configuring ShadCN UI.

### Source Documents

This document is aligned with the following project sources of truth:

- **PRD_NSEW_Phase2.md** — feature scope, access rules, deliverables, and page list.
- **Tech Stack (Ref. NSEW130126TC)** — official technology stack, target serverless architecture (1.01), core database table schemas (1.11), storage buckets and upload limits (1.06, 1.10), notification model (1.08), and search semantics (1.09).
- **AGENTS.md** — mandatory engineering and design constraints (Anti AI Slop, UI/UX quality, Vercel/React best practices).
- **SOW (Ref. NSEW130126DEV2)** — referenced by the PRD and Tech Stack but not present in the workspace; scope is taken from the PRD, which is derived from the SOW.

### Target Architecture and Forward Compatibility

The Tech Stack defines an eventual serverless architecture: Next.js frontend → Next.js API Routes → Supabase (PostgreSQL, Auth, Storage, Row Level Security), with email via Resend and PostgreSQL Full Text Search in Phase 2. **This frontend-only build does not implement any of those backend layers.** It instead organizes code so the future integration is low-friction: TypeScript types and mock data shapes mirror the core database tables defined in Tech Stack 1.11 (`users`, `logs`, `comments`, `books`, `book_notes`, `tags`, `notifications`), and per-page search mirrors the Phase 1 `ILIKE '%keyword%'` substring semantics described in Tech Stack 1.9.

### Security Note

Role-based show/hide behavior and the Read-Only restrictions in this build are **UI simulations only**, driven by the Active_Role against mock data. They are **not** a security boundary. Real access control (Supabase Row Level Security, JWT authentication, and server-side API route validation per Tech Stack 1.10) is deferred to a later backend phase and is explicitly out of scope here.

### Out of Scope for This Build

The following PRD/Tech Stack items are intentionally excluded from this frontend-only build because they require backend services or are not part of the defined page list: book file upload (Admin-only, PRD 4.9), real file storage and download delivery (Supabase Storage buckets `logs-files`, `ebooks`, `notes-files`), real email delivery (Resend), real authentication/session persistence, and "The Keys" handover (PRD 4.10). Their corresponding UI affordances may be presented but perform no real backend operation.

## Glossary

- **App**: The NSEW Phase 2 frontend application as a whole.
- **NSEW**: Northern School of Esoteric Wisdom.
- **Mock_Data_Store**: The collection of static TypeScript modules under `/lib/mock/` that provide all data to the App. No data persists beyond the running session.
- **Active_Role**: The role currently used to render the UI. It equals the mock signed-in user's role unless the Role_Preview_Switcher has overridden it.
- **Role_Preview_Switcher**: The Admin-only control that sets the Active_Role to a different role for preview/QA purposes (PRD 4.4 "View As").
- **Role**: One of the six access levels: `admin` (A), `teacher` (T), `senior_member` (S), `intermediate_member` (I), `member` (M), `read_only` (RO).
- **Read_Only_User**: A user whose Active_Role is `read_only`; can view permitted content but cannot perform interactive/mutating actions.
- **Role_Guard**: The `<RoleGuard>` component that conditionally renders content based on the Active_Role.
- **Sidebar_Navigation**: The persistent left navigation in the Root Layout that links to main pages and displays the mock user's name and role/rank.
- **Mobile_Navigation**: The collapsed navigation presented via a ShadCN Sheet on small viewports.
- **Login_Page**: The `/login` route.
- **Dashboard_Page**: The `/dashboard` route (PRD 4.7).
- **Logs_List_Page**: The `/logs` route listing the current user's logs.
- **Log_Detail_Page**: The `/logs/[id]` route showing a single log and its comment thread.
- **New_Log_Page**: The `/logs/new` route for creating a log.
- **Graph_Page**: The `/graph` route (PRD 4.1 Interactive Graph Dashboard).
- **Library_Page**: The `/library` route (PRD 4.9 catalog).
- **Book_Detail_Page**: The `/library/[id]` route showing one book and its notes.
- **Members_Page**: The `/members` route (PRD 4.13 Member Directory).
- **Notifications_Page**: The `/notifications` route (PRD 4.3 & 4.8).
- **Admin_Page**: The `/admin` route (PRD 4.14 hub).
- **Admin_Users_Page**: The `/admin/users` route (user management table).
- **Settings_Page**: The `/settings` route (PRD 4.8 external notification preferences).
- **Log_Type**: One of `experience`, `insight`, `knowledge`, `question`.
- **Visibility_Option**: A selectable visibility scope for a log, drawn from the role-dependent set defined in PRD 4.6.
- **Log_Status**: The lifecycle state of a log, either `draft` or `submitted`.
- **Comment_Thread**: The ordered list of comments attached to a log.
- **Announcement**: A pinnable public message shown on the Dashboard_Page (PRD 4.7).
- **Notification_Item**: A single in-app notification entry (PRD 4.3).
- **Tag**: A label attached to logs or books for organization and filtering (PRD 4.12).
- **Substring_Search**: Case-insensitive substring matching over a text field, mirroring the Phase 1 `ILIKE '%keyword%'` semantics in Tech Stack 1.9, evaluated in-memory against the Mock_Data_Store.
- **Core_Entity**: One of the data shapes mirroring the Tech Stack 1.11 core database tables — `users`, `logs`, `comments`, `books`, `book_notes`, `tags`, and `notifications` — represented as TypeScript types under `/types/` and populated by the Mock_Data_Store.
- **Confirmation_Dialog**: A ShadCN Dialog requiring explicit user confirmation before a destructive action proceeds.
- **Form_Validator**: The Zod + react-hook-form validation layer applied to every form in the App.
- **Loading_Skeleton**: A ShadCN Skeleton placeholder shown while a route segment or section is loading.
- **Empty_State**: A friendly informational placeholder shown when a list or section has no data.
- **Error_State**: The `error.tsx` boundary content shown when a route segment throws.

## Requirements

### Requirement 1: Project Scaffolding and Tooling

**User Story:** As a developer, I want a correctly scaffolded Next.js 14 project with the agreed tech stack, so that all feature work builds on a consistent, frontend-only foundation.

#### Acceptance Criteria

1. THE App SHALL be implemented as a Next.js project at version 14.x (>= 14.0.0 and < 15.0.0) using the App Router directory structure.
2. THE App SHALL use TypeScript for all application source files.
3. THE App SHALL use TailwindCSS for styling.
4. THE App SHALL use ShadCN UI as the component library, installed and configured within the project.
5. THE App SHALL install and make available within the project's component library the following ShadCN UI components for use across pages: Button, Input, Card, Dialog, Table, Badge, Select, Tabs, Sheet, DropdownMenu, Avatar, and Skeleton.
6. THE App SHALL source all displayed data from static modules under `/lib/mock/`, comprising `logs.ts`, `users.ts`, `books.ts`, `comments.ts`, `notifications.ts`, and `tags.ts`.
7. THE App SHALL define all shared TypeScript types under `/types/`, and the types representing Core_Entities SHALL include the fields defined for their corresponding tables in Tech Stack 1.11 (`users`: id, email, role, created_at; `logs`: id, user_id, log_type, description, log_date, visibility, is_anonymous, created_at; `comments`: id, log_id, user_id, content, created_at; `books`: id, title, description, file_url, uploaded_by, created_at; `book_notes`: id, book_id, author_id, content, attachment_url, created_at; `notifications`: id, user_id, type, reference_id, is_read, created_at).
8. THE App SHALL exclude explicit `any` type annotations from all hand-authored TypeScript source files (`.ts` and `.tsx`).
9. WHILE any page is rendering, THE App SHALL NOT issue real network API calls to retrieve application data, where Supabase queries are treated as a subset of network calls under this single restriction.
10. THE App SHALL place reusable components under `/components/shared/` and page-specific components within their corresponding route folder.
11. WHEN the project's production build command is executed, THE App SHALL complete the build with zero TypeScript type errors and zero build errors.

### Requirement 2: Root Layout and Navigation

**User Story:** As a signed-in user, I want a consistent layout with clear navigation, so that I can move between all areas of the application on any device.

#### Acceptance Criteria

1. WHILE a mock user is signed in, THE App SHALL render the Root Layout containing the Sidebar_Navigation on authenticated pages.
2. THE Sidebar_Navigation SHALL display the mock signed-in user's name and the user's role/rank.
3. THE Sidebar_Navigation SHALL provide navigation links to the Dashboard_Page, Logs_List_Page, Graph_Page, Library_Page, Members_Page, Notifications_Page, and Settings_Page.
4. WHERE the Active_Role is `admin`, THE Sidebar_Navigation SHALL provide a navigation link to the Admin_Page.
5. WHILE the viewport width is below 768px, THE App SHALL present navigation through the Mobile_Navigation using a ShadCN Sheet that is collapsed by default.
6. THE App SHALL use `next/link` for all internal navigation.
7. THE App SHALL use `next/image` for all rendered images.
8. WHILE the viewport width is between 320px and 1920px, THE App SHALL render every page without horizontal scrolling.
9. WHILE no mock user is signed in, THE App SHALL NOT render the Sidebar_Navigation, the Mobile_Navigation, or any other navigation component.
10. WHEN the user activates the Mobile_Navigation trigger, THE App SHALL open the ShadCN Sheet and display the same navigation links provided by the Sidebar_Navigation.
11. WHILE the Active_Role is not `admin`, THE Sidebar_Navigation SHALL NOT provide a navigation link to the Admin_Page.
12. THE Sidebar_Navigation SHALL apply a distinct active-state style to the navigation link corresponding to the current page.

### Requirement 3: Mock Authentication and Login

**User Story:** As a user, I want to sign in through a login form, so that I can access the application as a mock authenticated user.

#### Acceptance Criteria

1. THE Login_Page SHALL present a login form containing an email field and a password field.
2. IF the user submits the login form while the email field is empty, THEN THE Form_Validator SHALL prevent submission and display an inline validation message indicating the email field is required.
3. IF the user submits the login form with an email value that is not a valid email format (an address of the form local-part@domain) or that exceeds 254 characters, THEN THE Form_Validator SHALL prevent submission and display an inline validation message indicating the email value is invalid.
4. IF the user submits the login form while the password field is empty or contains more than 128 characters, THEN THE Form_Validator SHALL prevent submission and display an inline validation message indicating the password value is invalid.
5. WHEN the user submits the login form with a non-empty, valid-format email and a non-empty password that together match a user record in the Mock_Data_Store, THE App SHALL establish a mock signed-in session and navigate to the Dashboard_Page within 2 seconds.
6. IF the user submits the login form with field values that pass inline validation but do not match any user record in the Mock_Data_Store, THEN THE App SHALL remain on the Login_Page, retain the entered email value, and display an error message indicating the email or password is incorrect.

### Requirement 4: Role Model and Preview-as-Role Switcher

**User Story:** As an Admin, I want to preview the application as any role, so that I can verify role-based access and content visibility (PRD 4.4).

#### Acceptance Criteria

1. THE App SHALL define exactly six roles: `admin`, `teacher`, `senior_member`, `intermediate_member`, `member`, and `read_only`.
2. WHEN the App loads and no role preview is active, THE App SHALL set the Active_Role to the mock signed-in user's role.
3. WHERE the mock signed-in user's role is `admin`, THE App SHALL display the Role_Preview_Switcher in the Sidebar_Navigation or header at all times, regardless of the current preview state or UI context.
4. THE Role_Preview_Switcher SHALL offer exactly the six defined roles as selectable preview options.
5. WHEN an Admin selects a role in the Role_Preview_Switcher, THE App SHALL set the Active_Role to the selected role and re-render all role-dependent UI to reflect the selected role's permissions within 1 second.
6. WHILE the Active_Role is included in a Role_Guard's set of permitted roles, THE Role_Guard SHALL render its guarded content.
7. IF the Active_Role is not included in a Role_Guard's set of permitted roles, THEN THE Role_Guard SHALL NOT render its guarded content.
8. WHILE the mock signed-in user's role is not `admin`, THE App SHALL NOT display the Role_Preview_Switcher.
9. WHILE the Active_Role differs from the mock signed-in user's role, THE App SHALL display a persistent indicator identifying the role currently being previewed.
10. WHEN an Admin selects the option to exit role preview, THE App SHALL reset the Active_Role to the mock signed-in user's role.

### Requirement 5: Read-Only Restrictions

**User Story:** As the system, I want suspended (Read Only) users to be limited to viewing, so that suspended accounts cannot interact with content (PRD section 3).

#### Acceptance Criteria

1. WHILE the Active_Role is `read_only`, THE App SHALL hide or disable all controls that create, edit, or delete content — including the log creation control, the comment submission control, and the note create, edit, and delete controls — such that any control left visible in a disabled state is non-interactive.
2. WHILE the Active_Role is `read_only`, THE App SHALL allow navigation to and viewing of the Dashboard_Page, Logs_List_Page, Log_Detail_Page, Graph_Page, Library_Page, Book_Detail_Page, Members_Page, Notifications_Page, and Settings_Page, and SHALL NOT grant access to the Admin_Page.
3. WHILE the Active_Role is `read_only`, THE New_Log_Page SHALL hide or disable the log creation and submission controls and SHALL prevent any submission from adding a log to the Mock_Data_Store.
4. WHILE the Active_Role is `read_only`, THE Log_Detail_Page SHALL hide or disable the comment submission control.
5. WHILE the Active_Role is `read_only`, THE New_Log_Page SHALL display a message indicating that the account is view-only.
6. IF a content create, edit, or delete action — including comment submission — is initiated while the Active_Role is `read_only`, THEN THE App SHALL leave the Mock_Data_Store unchanged and SHALL retain the existing data.

### Requirement 6: Main Dashboard

**User Story:** As a signed-in user, I want a dashboard landing page, so that I can see announcements, a greeting, recent public logs, and active discussions (PRD 4.7).

#### Acceptance Criteria

1. WHEN the Dashboard_Page loads, THE Dashboard_Page SHALL display a welcome greeting addressed to the mock signed-in user by display name, and IF the display name is unavailable, THEN THE Dashboard_Page SHALL address the greeting to the user's username.
2. THE Dashboard_Page SHALL display an announcements section sourced from the Mock_Data_Store, ordering pinned announcements before unpinned announcements and ordering announcements within each group by descending creation date.
3. WHILE announcements exist and are not loading, AND WHERE the Active_Role is one of `admin`, `teacher`, or `senior_member`, THE Dashboard_Page SHALL display controls to pin and take down announcements.
4. WHERE the Active_Role is `intermediate_member`, `member`, or `read_only`, THE Dashboard_Page SHALL display announcements without pin or take-down controls.
5. THE Dashboard_Page SHALL display a list of at most 5 recent public logs posted by members other than the mock signed-in user, ordered by descending posting date.
6. THE Dashboard_Page SHALL display a list of at most 5 logs ordered by descending timestamp of their most recent comment.
7. WHEN the user activates the take-down control on an announcement, THE App SHALL present a Confirmation_Dialog before removing the announcement.
8. WHEN the user confirms removal in the Confirmation_Dialog, THE App SHALL remove the announcement from the in-session Mock_Data_Store and update the announcements section to exclude it.
9. IF the user cancels or dismisses the Confirmation_Dialog, THEN THE App SHALL retain the announcement and SHALL NOT remove it from the announcements section.
10. WHILE the Dashboard_Page data is loading, THE Dashboard_Page SHALL display a Loading_Skeleton and SHALL NOT display announcement pin or take-down controls.
11. IF the announcements section has no data, THEN THE Dashboard_Page SHALL display an Empty_State for announcements and SHALL NOT display announcement pin or take-down controls.

### Requirement 7: Logs List

**User Story:** As a member, I want to view a list of my logs with filters, so that I can find and manage my own entries.

#### Acceptance Criteria

1. WHEN the Logs_List_Page loads, THE Logs_List_Page SHALL display all of the current mock user's logs sourced from the Mock_Data_Store with no filters applied.
2. THE Logs_List_Page SHALL provide a filter control for Log_Type with an "All" option plus the options `experience`, `insight`, `knowledge`, and `question`.
3. THE Logs_List_Page SHALL provide a filter control for log visibility offering an "All" option plus each distinct Visibility_Option present among the current mock user's logs.
4. WHEN the user selects a specific Log_Type filter value, THE Logs_List_Page SHALL display only logs that match the selected Log_Type and also satisfy the active visibility filter.
5. WHEN the user selects a specific visibility filter value, THE Logs_List_Page SHALL display only logs that match the selected visibility and also satisfy the active Log_Type filter.
6. WHEN the user selects the "All" option for a filter, THE Logs_List_Page SHALL remove that filter from the active filter set.
7. WHEN the user selects a log entry, THE App SHALL navigate to the Log_Detail_Page for that log.
8. IF navigation to the Log_Detail_Page fails, THEN THE App SHALL display an error message, remain on the Logs_List_Page, and retain the currently displayed list.
9. WHILE the Logs_List_Page data is loading, THE Logs_List_Page SHALL display a Loading_Skeleton.
10. IF no logs match the active filters, THEN THE Logs_List_Page SHALL display an Empty_State.

### Requirement 8: Log Detail and Comment Thread

**User Story:** As a member, I want to read a log and its comments, so that I can follow and participate in discussion.

#### Acceptance Criteria

1. WHEN the Log_Detail_Page loads for a valid log identifier, THE Log_Detail_Page SHALL display the log's type, content, visibility, tags, and author attribution.
2. WHERE the log is marked anonymous, THE Log_Detail_Page SHALL display the author as anonymous rather than by name.
3. WHILE the log has successfully loaded and the Log_Detail_Page is not displaying a Loading_Skeleton or a not-found Empty_State, THE Log_Detail_Page SHALL display the Comment_Thread for the log sourced from the Mock_Data_Store.
4. WHERE the Active_Role permits interaction, AND WHILE the log has successfully loaded and the page is not displaying a Loading_Skeleton or a not-found Empty_State, THE Log_Detail_Page SHALL display a comment input control that accepts between 1 and 1000 characters.
5. IF the user submits a comment that contains no non-whitespace characters, THEN THE Form_Validator SHALL display an inline validation message indicating the comment is required, SHALL prevent submission, and SHALL retain the entered text.
6. IF the requested log identifier does not exist in the Mock_Data_Store, THEN THE Log_Detail_Page SHALL display a not-found Empty_State and SHALL NOT display log content or the Comment_Thread.
7. WHILE the Log_Detail_Page data is loading, THE Log_Detail_Page SHALL display a Loading_Skeleton.
8. WHEN the user submits a comment that contains at least one non-whitespace character and does not exceed 1000 characters, THE Log_Detail_Page SHALL add the comment to the in-session Mock_Data_Store and SHALL display it within the Comment_Thread.
9. IF the user submits a comment that exceeds 1000 characters, THEN THE Form_Validator SHALL display an inline validation message indicating the maximum length, SHALL prevent submission, and SHALL retain the entered text.
10. WHERE the Active_Role does not permit interaction, THE Log_Detail_Page SHALL NOT display the comment input control.

### Requirement 9: Create Log

**User Story:** As a member, I want to create a new log with type, content, visibility, tags, and an anonymous option, so that I can record and share an entry (PRD 4.6).

#### Acceptance Criteria

1. THE New_Log_Page SHALL present a form with a required Log_Type control, a required content field, a required visibility control, an optional Tag control, and an optional anonymous option.
2. THE New_Log_Page SHALL populate the visibility control with the Visibility_Option set permitted for the Active_Role as defined in Requirement 10.
3. WHEN the user submits the form with a content field that is empty or contains only whitespace, THE Form_Validator SHALL display an inline validation message and prevent submission.
4. WHEN the user submits the form without selecting a Log_Type, THE Form_Validator SHALL display an inline validation message and prevent submission.
5. WHEN the user submits the form without selecting a visibility value, THE Form_Validator SHALL display an inline validation message and prevent submission.
6. WHERE the Active_Role is `teacher`, THE New_Log_Page SHALL hide the anonymous posting option completely.
7. WHERE the Active_Role is `senior_member`, `intermediate_member`, or `member`, THE New_Log_Page SHALL offer the anonymous posting option.
8. WHEN the user submits the form and all field validation checks pass, THE App SHALL add the new log to the in-session Mock_Data_Store and navigate to the Logs_List_Page.
9. IF one or more field validation checks fail on submission, THEN THE App SHALL NOT add a log to the Mock_Data_Store and SHALL NOT navigate away from the New_Log_Page.
10. WHEN the user submits the form with a content field exceeding 5,000 characters, THE Form_Validator SHALL display an inline validation message and prevent submission.
11. WHEN the user submits the form with more than 10 tags, or with any tag that is shorter than 1 character or longer than 30 characters, THE Form_Validator SHALL display an inline validation message and prevent submission.

### Requirement 10: Role-Based Log Visibility Options

**User Story:** As the system, I want visibility options to match the author's role, so that log sharing follows the access rules in PRD 4.6.

#### Acceptance Criteria

1. WHERE the Active_Role is `teacher`, THE New_Log_Page SHALL offer exactly the following visibility options and no others: Teachers only; Teacher + Senior Member; Teacher + Intermediate Member; Teacher + Senior + Intermediate Member; and Public to all.
2. WHERE the Active_Role is `senior_member`, THE New_Log_Page SHALL offer exactly the following visibility options and no others: Teacher only; Teacher + fellow Senior Members; Teacher + Senior + Intermediate Member; and Public to all.
3. WHERE the Active_Role is `intermediate_member`, THE New_Log_Page SHALL offer exactly the following visibility options and no others: Teacher only; Teacher + Senior Member; Teacher + Senior + Intermediate Member; and Public to all.
4. WHERE the Active_Role is `member`, THE New_Log_Page SHALL offer exactly the following visibility options and no others: Teacher only; Teacher + Senior Member; and Public to all.
5. THE New_Log_Page SHALL allow exactly one Visibility_Option to be selected at a time.
6. WHEN the New_Log_Page loads, THE New_Log_Page SHALL preselect the most restrictive visibility option (Teacher(s) only) for the Active_Role's option set.
7. WHEN the Active_Role changes while the New_Log_Page is displayed, THE New_Log_Page SHALL replace the offered visibility options with the set permitted for the new Active_Role and reapply the default selection.

### Requirement 11: Interactive Graph Dashboard

**User Story:** As a member, I want to explore my logs as an interactive graph, so that I can visualize my entries by type and visibility (PRD 4.1).

#### Acceptance Criteria

1. WHEN the Graph_Page loads with no filter selections, THE Graph_Page SHALL render a Recharts visualization of all 15 to 20 mock log data points sourced from the Mock_Data_Store.
2. THE Graph_Page SHALL render each data point as a node that represents one log entry.
3. WHEN the user selects a node, THE App SHALL navigate to the Log_Detail_Page (`/logs/[id]`) for the corresponding log.
4. THE Graph_Page SHALL provide a Log_Type filter with an "all types" option plus the options `experience`, `insight`, `knowledge`, and `question`.
5. THE Graph_Page SHALL provide a visibility filter with an "all" option plus the options `public` and `only teacher`.
6. WHEN the user changes the Log_Type filter, THE Graph_Page SHALL render only nodes that match the selected Log_Type and also satisfy the active visibility filter.
7. WHEN the user changes the visibility filter, THE Graph_Page SHALL render only nodes that match the selected visibility and also satisfy the active Log_Type filter.
8. WHILE the Graph_Page data is loading, THE Graph_Page SHALL display a Loading_Skeleton and SHALL NOT display the Empty_State.
9. IF loading has completed and no nodes match the active filters, THEN THE Graph_Page SHALL display an Empty_State.
10. IF navigation to the Log_Detail_Page for a selected node fails, THEN THE App SHALL display an error message and remain on the Graph_Page with the current nodes retained.

### Requirement 12: Graph Dashboard Teacher/Admin Controls

**User Story:** As a Teacher or Admin, I want aggregate and per-member graph controls with date range and export, so that I can review member data (PRD 4.1).

#### Acceptance Criteria

1. WHERE the Active_Role is `teacher` or `admin`, THE Graph_Page SHALL provide a member selection control that defaults to all members selected and allows selecting all members or one or more specific members.
2. WHERE the Active_Role is `teacher` or `admin`, THE Graph_Page SHALL provide a date range picker that defaults to a range covering all available log dates and accepts a start date and an end date.
3. WHEN a Teacher or Admin changes the member selection, THE Graph_Page SHALL render only nodes whose author is among the selected members.
4. WHEN a Teacher or Admin changes the date range, THE Graph_Page SHALL render only nodes whose log dates fall on or within the selected start and end dates, inclusive of both endpoints.
5. WHERE the Active_Role is `teacher` or `admin`, THE Graph_Page SHALL display an enabled export-to-PDF button.
6. WHILE the Active_Role is one of `senior_member`, `intermediate_member`, `member`, or `read_only`, THE Graph_Page SHALL NOT display the member selection control, the date range picker, or the export-to-PDF button.
7. IF loading has completed and the member selection is empty or no nodes fall within the selected member and date range filters, THEN THE Graph_Page SHALL display the Empty_State and SHALL NOT display any nodes.
8. IF a Teacher or Admin selects a date range whose start date is after its end date, THEN THE Graph_Page SHALL display an inline validation message indicating that the range is invalid and SHALL retain the previously rendered nodes without applying the invalid range.
9. WHEN a Teacher or Admin activates the export-to-PDF button, THE Graph_Page SHALL perform no file export and SHALL leave the current graph view unchanged.

### Requirement 13: Digital Library Catalog

**User Story:** As a member, I want to browse and search the book catalog, so that I can find study materials (PRD 4.9).

#### Acceptance Criteria

1. WHEN the Library_Page loads, THE Library_Page SHALL display the book catalog sourced from the Mock_Data_Store.
2. THE Library_Page SHALL provide a search control that filters books by title using Substring_Search.
3. THE Library_Page SHALL provide a Tag filter control offering an all-Tags option that is selected by default.
4. WHEN the user enters a search term, THE Library_Page SHALL display only books whose titles contain the entered search term as a case-insensitive substring and that also satisfy the active Tag filter.
5. WHEN the user selects a specific Tag filter value, THE Library_Page SHALL display only books associated with the selected Tag that also match the active search term.
6. WHEN the user selects a book whose data exists in the Mock_Data_Store, THE App SHALL navigate to the Book_Detail_Page for that book.
7. IF the selected book data is invalid or missing, THEN THE App SHALL NOT attempt navigation, SHALL display a message that the book is unavailable, remain on the Library_Page, and retain the active search term and Tag filter.
8. WHILE the Library_Page data is loading, THE Library_Page SHALL display a Loading_Skeleton, and once book data is displayed THE Library_Page SHALL NOT display the Loading_Skeleton.
9. IF no books match the active search and filters, THEN THE Library_Page SHALL display an Empty_State.
10. WHILE the search control is empty or contains only whitespace, THE Library_Page SHALL display all books that satisfy the active Tag filter.

### Requirement 14: Book Detail and Notes

**User Story:** As a member, I want to view a book's details and its notes, so that I can study the material and read contributors' notes (PRD 4.9).

#### Acceptance Criteria

1. WHEN the Book_Detail_Page loads for a valid book identifier that exists in the Mock_Data_Store, THE Book_Detail_Page SHALL display the book's title, description, and tags.
2. WHILE the book exists in the Mock_Data_Store and has at least one associated note, THE Book_Detail_Page SHALL display the list of associated notes ordered by creation date with the most recently created note first, each note showing its creation date.
3. WHILE the book exists in the Mock_Data_Store, THE Book_Detail_Page SHALL display a download control for the book file labeled with the file's format (one of `pdf`, `epub`, `chm`, or `htm` per PRD 4.9), and activating the control SHALL perform no real file download in this frontend-only build.
4. WHERE the Active_Role is one of `admin`, `teacher`, or `senior_member`, THE Book_Detail_Page SHALL display controls to create, edit, and delete notes.
5. WHERE the Active_Role is one of `intermediate_member`, `member`, or `read_only`, THE Book_Detail_Page SHALL NOT display controls to create, edit, or delete notes.
6. WHEN the user activates a note delete control, THE App SHALL present a Confirmation_Dialog and SHALL NOT remove the note before the user confirms, and IF the Confirmation_Dialog cannot be shown, THEN THE App SHALL NOT remove the note.
7. IF the requested book identifier does not exist in the Mock_Data_Store, THEN THE Book_Detail_Page SHALL display a not-found Empty_State and SHALL NOT display book content, notes, or the download control.
8. IF the not-found Empty_State fails to render, THEN THE Book_Detail_Page SHALL fall back to the route Error_State.
9. WHILE the Book_Detail_Page data is loading, THE Book_Detail_Page SHALL display a Loading_Skeleton.
10. WHILE the book exists in the Mock_Data_Store and has no associated notes, THE Book_Detail_Page SHALL display a notes Empty_State indicating that no notes exist and SHALL NOT display the notes list.
11. WHEN the user confirms deletion in the Confirmation_Dialog, THE App SHALL remove the note from the displayed notes list and display a success notification.
12. WHEN the user cancels or dismisses the Confirmation_Dialog, THE App SHALL retain the note in the displayed notes list unchanged and close the Confirmation_Dialog.
13. WHERE a note has an associated attachment, THE Book_Detail_Page SHALL display the attachment reference (one of the `png`, `jpg`, or `pdf` formats per PRD 4.9) alongside the note.

### Requirement 15: Member Directory

**User Story:** As a signed-in user, I want a searchable member directory, so that I can find other members and see their rank (PRD 4.13).

#### Acceptance Criteria

1. WHEN the Members_Page loads, THE Members_Page SHALL display all members sourced from the Mock_Data_Store, with each entry showing the member's username and rank.
2. THE Members_Page SHALL provide a search control that filters the displayed members by username using Substring_Search and that accepts up to 100 characters of input.
3. WHEN the user enters a non-empty search term, THE Members_Page SHALL display only members whose username contains the search term as a case-insensitive substring, after ignoring leading and trailing whitespace in the search term.
4. WHILE the search control is empty or contains only whitespace, THE Members_Page SHALL display all members sourced from the Mock_Data_Store.
5. WHILE the Members_Page data is loading, THE Members_Page SHALL display a Loading_Skeleton and SHALL NOT display the Empty_State, and other page UI elements MAY display alongside the Loading_Skeleton.
6. IF loading has completed and no members match the active search term, THEN THE Members_Page SHALL display an Empty_State.

### Requirement 16: In-App Notifications

**User Story:** As a signed-in user, I want to view my in-app notifications, so that I can stay aware of reviews, comments, mentions, and announcements (PRD 4.3 and 4.8).

#### Acceptance Criteria

1. WHEN the Notifications_Page loads AND the current mock user has one or more notifications, THE Notifications_Page SHALL display the current mock user's notifications sourced from the Mock_Data_Store, ordered from most recent to oldest by notification timestamp.
2. THE Notifications_Page SHALL display, for each Notification_Item, its notification type (log submitted for review, new comment on own log, @mention, or new announcement), a reference to the related entity, and its timestamp.
3. THE Notifications_Page SHALL visually distinguish unread Notification_Items from read Notification_Items by rendering a persistent unread indicator on each unread Notification_Item that is absent on every read Notification_Item.
4. WHEN the user selects an unread Notification_Item, THE App SHALL mark that Notification_Item as read in the in-session Mock_Data_Store AND SHALL update that Notification_Item's displayed state to read by removing its unread indicator within 1 second, without requiring a reload of the Notifications_Page.
5. WHILE the Notifications_Page is retrieving notification data from the Mock_Data_Store, THE Notifications_Page SHALL display a Loading_Skeleton in place of the notification list.
6. IF the current mock user's notification count is zero, THEN THE Notifications_Page SHALL display an Empty_State containing a message indicating that there are no notifications to show.
7. IF the Notifications_Page fails to retrieve notification data from the Mock_Data_Store, THEN THE Notifications_Page SHALL display an error state indicating that notifications could not be loaded AND SHALL leave the previously displayed notification data unchanged.

### Requirement 17: Admin Hub

**User Story:** As an Admin, I want an administration hub with clear sub-areas, so that I can access user management, announcements, moderation, and activity monitoring (PRD 4.14).

#### Acceptance Criteria

1. WHERE the Active_Role is `admin`, THE Admin_Page SHALL display exactly four selectable sub-menus: User Management, Announcement Management, Content Moderation, and Activity Monitor.
2. WHEN an Admin selects the User Management sub-menu, THE App SHALL navigate to the Admin_Users_Page within 2 seconds.
3. WHEN an Admin selects the Announcement Management, Content Moderation, or Activity Monitor sub-menu, THE App SHALL navigate to the corresponding sub-area view within 2 seconds.
4. IF the Active_Role is not `admin`, THEN THE Admin_Page SHALL display a message indicating that administrator privileges are required and SHALL NOT display any of the four sub-menus.
5. IF any of the four required sub-menus is missing while the Active_Role is `admin`, THEN THE Admin_Page SHALL display a message indicating the hub is unavailable and SHALL NOT display a partial set of sub-menus.

### Requirement 18: Admin User Management

**User Story:** As an Admin, I want a user management table with rank and suspension controls, so that I can manage members (PRD 4.14 and section 3).

#### Acceptance Criteria

1. WHEN the Admin_Users_Page loads, THE Admin_Users_Page SHALL display a table of users sourced from the Mock_Data_Store, showing each user's username, role, and rank.
2. THE Admin_Users_Page SHALL display a change-rank control for each user row.
3. THE Admin_Users_Page SHALL display a suspend control for each user row.
4. WHEN the Admin activates the suspend control for a user, THE App SHALL present a Confirmation_Dialog before applying the suspend action.
5. WHILE the Admin_Users_Page data is loading, THE Admin_Users_Page SHALL display a Loading_Skeleton.
6. WHILE the Active_Role is `admin`, THE Admin_Users_Page SHALL display the user table together with the change-rank and suspend controls and SHALL NOT display an access-restricted message.
7. IF the Active_Role is not `admin`, THEN THE Admin_Users_Page SHALL display an access-restricted message and SHALL NOT display the user table or its controls.
8. WHEN the Admin selects a new rank in the change-rank control for a user, THE App SHALL update that user's rank in the in-session Mock_Data_Store and reflect the new rank in the user's row.
9. WHEN the Admin confirms the suspend action in the Confirmation_Dialog, THE App SHALL set the user's role to `read_only` in the in-session Mock_Data_Store and reflect the change in the user's row.
10. WHEN the Admin cancels or dismisses the suspend Confirmation_Dialog, THE App SHALL leave the user's role unchanged and retain the existing row value.

### Requirement 19: Notification Settings

**User Story:** As a signed-in user, I want to control my external notification preferences, so that I can opt out of email notifications (PRD 4.8).

#### Acceptance Criteria

1. WHEN the Settings_Page loads, THE Settings_Page SHALL display the current external email notification preference sourced from the Mock_Data_Store as one of two discrete states: subscribed or opted-out.
2. WHILE the preference data has loaded successfully, THE Settings_Page SHALL provide an opt-out toggle for external email notifications that reflects the current preference state, where the enabled position indicates the user receives external email notifications and the opted-out position indicates the user does not.
3. WHEN the user changes the opt-out toggle, THE App SHALL update the external email notification preference in the in-session Mock_Data_Store to match the toggle's new state and SHALL set the toggle to display that new state.
4. WHEN the App updates the external email notification preference, THE App SHALL display a visible confirmation indicating the preference was saved within 1 second of the change.
5. IF the preference data fails to load, THEN THE Settings_Page SHALL display a generic error message and SHALL disable the opt-out toggle until the preference data loads successfully.
6. WHILE the Settings_Page data is loading, THE Settings_Page SHALL display a Loading_Skeleton.

### Requirement 20: Universal Page States and Form Behavior

**User Story:** As a user, I want consistent loading, empty, error, and validation feedback, so that the application feels reliable and polished (AGENTS.md UI quality standards).

#### Acceptance Criteria

1. WHILE a route segment that loads data is fetching, THE App SHALL display a Loading_Skeleton (a placeholder that mirrors the page's content layout) via `loading.tsx` instead of a blank screen or a plain spinner.
2. IF a route segment fails to render or its data fetch fails, THEN THE App SHALL display an Error_State via `error.tsx` that includes a message indicating the failure occurred and a control allowing the user to retry the failed operation.
3. WHEN a list-based page (such as search results, feeds, or collections) has no data to display, THE App SHALL display an Empty_State containing an explanatory message describing why no items are shown and a suggested next action the user can take.
4. WHEN a user submits any form, THE App SHALL validate all of the form's fields against Zod schemas integrated with react-hook-form before processing the submission.
5. IF a form field fails validation, THEN THE Form_Validator SHALL display an inline error message adjacent to the affected field that identifies the validation rule the input violated.
6. WHEN the user initiates a destructive action (any action that permanently deletes, removes, or suspends data or an account), THE App SHALL present a Confirmation_Dialog that requires explicit confirmation before the action proceeds.
7. IF one or more form fields fail validation, THEN THE Form_Validator SHALL prevent the form from being submitted until all validation errors are resolved.
8. IF the user cancels or dismisses the Confirmation_Dialog, THEN THE App SHALL, as a single atomic outcome, abort the destructive action and leave the affected data unchanged.
9. WHEN the user confirms the destructive action in the Confirmation_Dialog, THE App SHALL allow the action to proceed and modify or delete the affected data as intended.

### Requirement 21: Anti AI Slop Design Standards

**User Story:** As a stakeholder, I want the interface to feel like an intentional professional internal tool, so that it does not look like a generic AI-generated template (AGENTS.md Impeccable standards).

#### Acceptance Criteria

1. WHERE an interface element (in navigation, buttons, menus, toolbars, and status indicators) displays an icon, THE App SHALL render that icon using lucide-react; interface elements MAY display no icon at all.
2. THE App SHALL NOT use emoji characters as interface icons.
3. THE App SHALL apply a limited, consistent color palette of no more than three primary or accent hues plus one neutral grayscale ramp.
4. THE App SHALL NOT render on authenticated internal pages a centered hero section consisting of a full-width banner with a heading at 36px (text-4xl) or larger and a centered call-to-action button.
5. THE App SHALL NOT apply multi-hue decorative gradients (such as purple-to-blue or teal-to-cyan) to page backgrounds, headers, cards, or buttons.
6. THE App SHALL NOT apply drop shadows larger than medium elevation, and SHALL NOT use the `shadow-xl` or `shadow-2xl` utilities as a default decorative treatment; the App MAY use no drop shadows at all.
