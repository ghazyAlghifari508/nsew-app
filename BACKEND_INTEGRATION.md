# NSEW Phase 2 — Backend Integration Status

## Overview

Aplikasi NSEW Phase 2 sekarang mendukung **dual-mode operation**:
- **Mock mode** (tanpa Supabase): semua data dari `/lib/mock/`, mutations lokal saja
- **Real mode** (dengan Supabase): auth, data, dan mutations persist ke database

Mode ditentukan otomatis berdasarkan ketersediaan environment variables.

## Setup Supabase

### 1. Buat `.env.local`

```bash
cp .env.local.example .env.local
```

Isi dengan values dari Supabase Dashboard:
- `NEXT_PUBLIC_SUPABASE_URL` — Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` — service role key (server-only)

### 2. Jalankan Migration

Buka Supabase SQL Editor dan jalankan:
1. `supabase/migrations/001_initial_schema.sql` — schema + RLS policies
2. `supabase/seed.sql` — sample data

### 3. Buat Auth Users

Di Supabase Dashboard → Authentication → Users, buat users dengan:
- Email + password yang cocok dengan seed data
- UUID yang cocok dengan `public.users.id` di seed

Contoh (password convention: `<username>-pw`):
| Email | Password | UUID |
|-------|----------|------|
| evance@nsew.school | evance-pw | 00000000-0000-0000-0000-000000000001 |
| mthorne@nsew.school | mthorne-pw | 00000000-0000-0000-0000-000000000002 |
| dfrost@nsew.school | dfrost-pw | 00000000-0000-0000-0000-000000000008 |
| cwebb@nsew.school | cwebb-pw | 00000000-0000-0000-0000-000000000011 |

## Architecture

```
Browser → AuthProvider (Supabase session)
       → AppStoreProvider (useReducer)
           ├── Initial seed: /lib/mock (fallback)
           ├── HYDRATE_FROM_DB: replaces with Supabase data after login
           └── Mutations: optimistic update + Server Action persist
```

### Data Flow (Real Mode)

1. User login → `supabase.auth.signInWithPassword`
2. AuthProvider detects session → fetches user profile from `users` table
3. AppStoreProvider sees `dbUser` → dispatches `LOGIN`
4. `hydrateFromDb()` fires → fetches all data via Server Actions → dispatches `HYDRATE_FROM_DB`
5. Store now has real database data
6. User performs mutation → optimistic dispatch + Server Action persist

### Data Flow (Mock Mode)

1. User login → `matchCredentials()` against mock seed
2. Store dispatched `LOGIN` with mock user id
3. Store stays seeded from `/lib/mock/`
4. Mutations → dispatch only (no persist, reset on refresh)

## File Structure

```
lib/supabase/
  client.ts          — Browser Supabase client
  server.ts          — Server-side Supabase client (cookies)
  admin.ts           — Service role client (server-only)
  auth-provider.tsx  — Auth context (session, profile, signOut)

app/actions/
  logs.ts            — fetchLogs, fetchLogById, createLog
  comments.ts        — fetchCommentsByLogId, createComment
  announcements.ts   — fetchAnnouncements, deleteAnnouncement, togglePinAnnouncement
  notifications.ts   — fetchNotifications, markNotificationRead
  books.ts           — fetchBooks, fetchBookById, fetchBookNotes, createBookNote, deleteBookNote, fetchTags, fetchBookTags
  users.ts           — fetchUsers, updateUserRole, updateUserRank, suspendUser
  settings.ts        — fetchNotificationPreferences, updateNotificationPreferences

lib/data/
  use-supabase-data.ts — Generic data hook + callServerAction utility
  index.ts             — Barrel export

supabase/
  migrations/001_initial_schema.sql — Full schema + indexes + RLS
  seed.sql                          — Sample data for testing

middleware.ts        — Session refresh on every request
.env.local.example   — Template for env vars
```

## Features — Real Backend Status

| Feature | Read (fetch) | Write (persist) | Notes |
|---------|:---:|:---:|-------|
| Login/Auth | ✅ | ✅ | Supabase Auth |
| Logout | ✅ | ✅ | supabase.auth.signOut |
| User profile | ✅ | — | Fetched after login |
| Logs list | ✅ | — | Via HYDRATE_FROM_DB |
| Create log | — | ✅ | createLog Server Action |
| Comments | ✅ | ✅ | fetch + createComment |
| Announcements | ✅ | ✅ | fetch + delete + togglePin |
| Notifications | ✅ | ✅ | fetch + markAsRead |
| Books | ✅ | — | Via HYDRATE_FROM_DB |
| Book notes | ✅ | ✅ | fetch + create + delete |
| Tags | ✅ | — | Via HYDRATE_FROM_DB |
| Members | ✅ | — | Via HYDRATE_FROM_DB |
| Admin: change rank | — | ✅ | updateUserRank |
| Admin: suspend | — | ✅ | suspendUser |
| Settings: email pref | — | ✅ | updateNotificationPreferences |
| Role preview | — | — | Frontend-only state (by design) |
| Export PDF | — | — | Stub/no-op (by design) |
| File upload | — | — | TODO: Supabase Storage |

## Security

- **RLS enabled** on all 11 tables
- **Auth checks** in every Server Action (getUser + role verification)
- **Zod validation** on all mutation inputs
- **Service role** only used in `lib/supabase/admin.ts` (server-only)
- **Role preview** is frontend-only state — never changes real role in DB
- **Read-only users** blocked at both frontend (reducer no-op) and backend (RLS + action checks)

## Mock Data (Retained)

Mock data in `/lib/mock/` is **intentionally kept** as:
- Fallback when Supabase is not configured
- Development convenience (no DB needed to run the app)
- Initial store seed (overridden by HYDRATE_FROM_DB when Supabase is active)

Do NOT delete mock data unless you're sure Supabase is always available.

## TODO (Future)

- [ ] File upload for book notes (Supabase Storage)
- [ ] Real-time subscriptions for notifications
- [ ] Server-side auth redirect in middleware (currently client-side only)
- [ ] Pagination for large datasets
- [ ] Full-text search (PostgreSQL FTS) instead of ILIKE
- [ ] Email notifications via Resend
