# AGENTS.md — Instruksi untuk AI Agent
## Proyek: NSEW Application — Phase 2

---

## 🔒 ATURAN UTAMA: ANTI-HALUSINASI

### 1. Cek Codebase Terlebih Dahulu — SELALU

Sebelum menulis satu baris kode pun, AI **WAJIB** melakukan langkah berikut secara berurutan:

1. **Baca struktur folder** proyek secara menyeluruh.
2. **Cari file yang relevan** — komponen, hooks, utils, types, schema database — sebelum membuat yang baru.
3. **Baca isi file** yang ada sebelum memodifikasi atau mereferensikannya.
4. **Jangan pernah mengasumsikan** nama fungsi, nama komponen, nama tabel, nama kolom, atau nama variabel — selalu verifikasi langsung dari codebase.
5. Jika file atau fungsi yang dicari **tidak ditemukan**, nyatakan secara eksplisit: *"File ini belum ada di codebase"* — jangan mengarang seolah-olah ada.

### 2. Dilarang Mengarang (Fabrication Rules)

- ❌ **Dilarang** membuat nama fungsi, variabel, atau komponen yang tidak ada di codebase.
- ❌ **Dilarang** mengasumsikan struktur database — selalu cek file migration/schema Supabase yang ada.
- ❌ **Dilarang** mengarang nama tabel, kolom, atau relasi — verifikasi dari file schema atau migration.
- ❌ **Dilarang** membuat import dari path yang belum dikonfirmasi keberadaannya.
- ❌ **Dilarang** mengarang response dari API — selalu ikuti kontrak API yang sudah ada.
- ✅ Jika tidak yakin → **tanya dulu**, jangan asumsikan.

### 3. Referensi Dokumen Proyek

Selalu jadikan dokumen berikut sebagai sumber kebenaran (source of truth):

- `PRD_NSEW_Phase2.md` — daftar fitur, aturan akses, dan deliverables.
- `TECH_STACK` (Ref. NSEW130126TC) — pilihan teknologi yang sudah disepakati.
- `SOW Phase 2` (Ref. NSEW130126DEV2) — ruang lingkup, milestone, dan kriteria penerimaan.

---

## 🎨 SKILL: UI/UX PRO MAX

> Setiap kali membangun komponen frontend atau halaman, AI **WAJIB** mengaktifkan skill ini.

### Prinsip Desain

- **Visual Hierarchy** yang jelas — pengguna tahu di mana harus menatap pertama kali.
- **Konsistensi** — spacing, warna, tipografi, dan border radius harus konsisten di seluruh aplikasi.
- **Whitespace** digunakan secara strategis — jangan sesaki layar dengan elemen.
- **Feedback visual** untuk setiap interaksi: hover state, loading state, empty state, error state.
- **Aksesibilitas (a11y)** — gunakan semantic HTML, aria-label, contrast ratio yang memadai.
- **Responsive by default** — desain mobile-first, pastikan tampilan di semua breakpoint.

### Komponen UI Standar

- Selalu gunakan **ShadCN UI** sebagai component library utama.
- Extend komponen ShadCN sesuai kebutuhan, jangan override dari luar.
- Gunakan **TailwindCSS utility classes** — hindari CSS inline atau style tag.
- Animasi dan transisi menggunakan `transition-*` dan `animate-*` dari Tailwind.

### Standar Kualitas UI

- Setiap halaman harus memiliki **loading skeleton**, bukan spinner polos.
- Setiap form harus memiliki **validasi inline** dengan pesan error yang deskriptif.
- Setiap aksi destruktif (hapus, suspend) harus memiliki **dialog konfirmasi**.
- Empty state harus memiliki **ilustrasi atau pesan yang ramah pengguna**, bukan halaman kosong.
- Toast/notification menggunakan sistem yang sudah ada di ShadCN (`sonner` atau `toast`).

---

## 🚫 SKILL: IMPECCABLE — ANTI AI SLOP DESIGN

> AI **WAJIB** menghindari pola desain generik yang terlihat seperti template AI murahan.

### Hal yang DILARANG (AI Slop Patterns)

- ❌ **Dilarang** menggunakan card grid 3 kolom generik sebagai solusi default untuk semua halaman.
- ❌ **Dilarang** menggunakan hero section dengan teks "Welcome to [App Name]" dan tombol CTA besar di tengah.
- ❌ **Dilarang** menggunakan gradien ungu-ke-biru atau teal-ke-cyan sebagai pemanis visual tanpa alasan desain yang jelas.
- ❌ **Dilarang** menggunakan ikon emoji sebagai pengganti ikon yang proper.
- ❌ **Dilarang** membuat sidebar dengan list item yang semuanya diberi icon bulat berwarna-warni.
- ❌ **Dilarang** menggunakan shadow yang berlebihan (`shadow-2xl` di mana-mana).
- ❌ **Dilarang** membuat badge/chip dengan warna berbeda untuk setiap status tanpa sistem warna yang konsisten.
- ❌ **Dilarang** menggunakan font ukuran raksasa (text-6xl, text-7xl) hanya untuk kesan "modern".
- ❌ **Dilarang** membuat layout yang terlihat seperti landing page SaaS untuk halaman internal app.

### Hal yang DIWAJIBKAN (Impeccable Standards)

- ✅ Desain harus terasa **intentional** — setiap elemen ada karena alasan fungsional atau hierarki visual yang jelas.
- ✅ Palet warna **terbatas dan konsisten** — maksimal 2-3 warna utama + neutral.
- ✅ Tipografi **disiplin** — maksimal 2 ukuran font per halaman kecuali ada alasan kuat.
- ✅ Layout menggunakan **grid system yang konsisten** — jangan campur-campur pendekatan layout.
- ✅ Interaksi harus terasa **native dan natural** — bukan flashy atau over-animated.
- ✅ Desain harus bisa **dipertahankan secara argumen** — jika ditanya "kenapa kamu pakai ini?", harus ada jawaban desain yang valid.

---

## ⚛️ SKILL: VERCEL + REACT BEST PRACTICES

> Berlaku untuk semua kode frontend Next.js 14 (App Router).

### Arsitektur Komponen

- Gunakan **Server Components** sebagai default — gunakan `"use client"` hanya jika memang diperlukan (event handler, hooks, browser API).
- Pisahkan **data fetching** di Server Component, passing data ke Client Component sebagai props.
- Gunakan **Suspense** dan **loading.tsx** untuk streaming UI.
- Gunakan **error.tsx** untuk error boundary di setiap route segment.

### Data Fetching

- Gunakan **fetch dengan caching** di Server Components (`cache: 'force-cache'` atau `revalidate`).
- Untuk data yang sering berubah, gunakan `revalidate: 0` atau Route Handler.
- **Jangan fetch di Client Component** kecuali untuk data yang benar-benar real-time atau user-triggered.
- Gunakan **Parallel Data Fetching** (`Promise.all`) untuk menghindari waterfall.

### Routing & Navigation

- Gunakan **App Router** (`/app` directory) — jangan campur dengan Pages Router.
- Gunakan **`<Link>`** dari `next/link` untuk semua navigasi internal — jangan gunakan `<a>` tag biasa.
- Gunakan **`useRouter`** dari `next/navigation` (bukan `next/router`).
- Gunakan **`redirect()`** dari `next/navigation` untuk redirect di Server Component.

### Performa

- Gunakan **`next/image`** untuk semua gambar — jangan `<img>` tag biasa.
- Gunakan **`next/font`** untuk font — jangan load font dari CDN eksternal.
- Implementasikan **lazy loading** untuk komponen berat menggunakan `dynamic()`.
- Hindari **prop drilling** lebih dari 2 level — gunakan Context atau Zustand jika perlu.

### TypeScript

- **Selalu** gunakan TypeScript — tidak ada `any` kecuali sangat terpaksa dan diberi komentar alasannya.
- Definisikan **interface/type** untuk semua props komponen.
- Gunakan **Zod** untuk validasi input form dan API response.

### Struktur File

- Komponen yang digunakan di banyak tempat → `/components/ui/` atau `/components/shared/`.
- Komponen yang spesifik untuk satu halaman → di dalam folder route yang bersangkutan.
- Semua server actions → `/app/actions/` dengan suffix `Action` (contoh: `createLogAction`).

---

## 🗄️ SKILL: SUPABASE + POSTGRESQL BEST PRACTICES

> Berlaku untuk semua operasi database, auth, dan storage.

### Keamanan — Row Level Security (RLS)

- **RLS harus diaktifkan** di semua tabel — tidak ada tabel yang boleh dibiarkan tanpa RLS.
- Setiap policy RLS harus **sesempit mungkin** — prinsip least privilege.
- Contoh pola RLS yang benar:
  ```sql
  -- Member hanya bisa akses log milik sendiri
  CREATE POLICY "member_own_logs" ON logs
    FOR ALL USING (auth.uid() = user_id);

  -- Teacher bisa baca semua log yang disubmit untuk review
  CREATE POLICY "teacher_read_submitted_logs" ON logs
    FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM users
        WHERE users.id = auth.uid()
        AND users.role = 'teacher'
      )
    );
  ```
- **Jangan pernah** menggunakan `service_role` key di client-side — hanya di server-side (API Routes / Server Actions).

### Query & Performa

- Selalu gunakan **select spesifik** — jangan `select('*')` kecuali benar-benar perlu semua kolom.
- Gunakan **index** pada kolom yang sering di-query (foreign keys, status, created_at).
- Gunakan **`count`** dengan `{ count: 'exact', head: true }` untuk pagination — jangan ambil semua data hanya untuk menghitung.
- Gunakan **`.range()`** untuk pagination — jangan load semua data sekaligus.
- Gunakan **`ilike`** untuk pencarian case-insensitive di Phase 1; upgrade ke **Full Text Search** di Phase 2.

### Autentikasi

- Selalu gunakan **`supabase.auth.getUser()`** di server-side untuk verifikasi session — jangan percaya `getSession()` saja di server.
- Gunakan **middleware** (`middleware.ts`) untuk proteksi route — jangan hanya mengandalkan client-side redirect.
- Simpan informasi role/rank user di tabel `users` yang terpisah — jangan di JWT metadata kecuali untuk cache sementara.

### Storage

- Gunakan **bucket yang terpisah** per jenis file: `logs-files`, `ebooks`, `notes-files`.
- Atur **RLS policy pada storage bucket** — jangan biarkan bucket bersifat public kecuali disengaja.
- Validasi **tipe file dan ukuran** di server-side (API Route / Server Action) — jangan hanya di client-side.
- Batas ukuran file:
  - Buku (ebooks): maks **200MB** — format: `pdf`, `epub`, `chm`, `htm`
  - Lampiran catatan: maks **2MB** — format: `png`, `jpg`, `pdf`

### Migrasi Database

- Semua perubahan schema harus menggunakan **file migrasi SQL** yang terdokumentasi — jangan ubah schema langsung di dashboard Supabase.
- Beri nama migrasi secara deskriptif: `20260131_add_belt_rank_to_users.sql`.
- Selalu test migrasi di environment staging sebelum production.

### Penanganan Error

- Selalu destructure `{ data, error }` dari setiap query Supabase dan **tangani errornya**.
- Jangan expose pesan error database mentah ke pengguna — log di server, tampilkan pesan generik di client.

---

## 📋 CHECKLIST SEBELUM MENGHASILKAN KODE

Sebelum menulis atau memodifikasi kode apapun, pastikan:

- [ ] Sudah membaca struktur folder codebase yang relevan.
- [ ] Sudah memverifikasi nama komponen/fungsi/tabel yang akan digunakan.
- [ ] Sudah memastikan tidak ada komponen/fungsi serupa yang sudah ada (hindari duplikasi).
- [ ] Desain UI sudah melewati filter Anti AI Slop.
- [ ] Komponen baru sudah menggunakan Server Component jika memungkinkan.
- [ ] RLS sudah dipertimbangkan untuk setiap operasi database baru.
- [ ] TypeScript types/interface sudah didefinisikan untuk data baru.
- [ ] Loading, error, dan empty state sudah direncanakan.

---

## 🚨 ESKALASI — KAPAN HARUS BERHENTI DAN BERTANYA

AI **WAJIB berhenti dan bertanya** kepada developer jika menemukan kondisi berikut:

1. Struktur file atau komponen yang diperlukan **tidak ditemukan** di codebase.
2. Terdapat **ambiguitas logika bisnis** yang tidak tercakup di PRD atau SOW.
3. Perubahan yang diminta akan **mempengaruhi RLS atau skema database** secara signifikan.
4. Terdapat **konflik** antara instruksi yang diberikan dengan kode yang sudah ada.
5. Diminta melakukan sesuatu yang **bertentangan** dengan aturan di dokumen ini.

---

*AGENTS.md — NSEW Phase 2 | Dibuat berdasarkan PRD, SOW (Ref. NSEW130126DEV2), dan Tech Stack (Ref. NSEW130126TC)*