# Dokumen Persyaratan Produk (PRD)
## Aplikasi Northern School of Esoteric Wisdom (NSEW) — Fase 2

| Field | Detail |
|---|---|
| **Proyek** | Aplikasi NSEW Software — Fase 2 |
| **Referensi** | NSEW130126DEV2 (SOW), NSEW130126TC (Tech Stack) |
| **Klien** | Excelia Dewi |
| **Project Manager** | Maxwell Genevianto Rohanda |
| **Lead Developer** | Obed Bari Tredouna |
| **Estimasi Durasi** | 90 Hari Kalender sejak tanggal Kick-off |
| **Total Biaya** | 1.000 CAD |
| **Versi Dokumen** | 1.0 |

---

## 1. Ringkasan Eksekutif

Fase 2 bertujuan untuk melengkapi fungsionalitas aplikasi NSEW dengan fitur visualisasi canggih, sistem gamifikasi berupa hierarki peringkat (Belt), dan penyempurnaan manajemen pengguna. Fase ini juga mencakup Peluncuran Penuh (Full Launch) dan serah terima total seluruh aset proyek ("The Keys") kepada Klien.

---

## 2. Tech Stack

| # | Layer | Teknologi |
|---|---|---|
| **Arsitektur** | Keseluruhan | Modern Serverless Web Architecture |
| **1.02** | Frontend Framework | Next.js 14 (App Router) |
| **1.02** | Bahasa | TypeScript |
| **1.02** | UI Framework | TailwindCSS |
| **1.02** | Component Library | ShadCN UI |
| **1.03** | Backend | Next.js API Routes (Serverless) |
| **1.04** | Database | Supabase (Managed PostgreSQL) |
| **1.05** | Autentikasi | Supabase Auth |
| **1.06** | Penyimpanan File | Supabase Storage |
| **1.07** | Hosting (Fase 1) | Vercel |
| **1.07** | Hosting (Fase 2) | DigitalOcean (App Platform atau Droplets) |
| **1.07** | Visualisasi Graf | Recharts (D3.js) |
| **1.08** | Notifikasi (Fase 2) | Notifikasi Email via Resend |
| **1.09** | Pencarian (Fase 2) | PostgreSQL Full Text Search; Opsional: Meilisearch / Algolia |
| **1.10** | Keamanan | Supabase Row Level Security (RLS), JWT Authentication |

### Tabel Database Utama

| Tabel | Field |
|---|---|
| `users` | id, email, role, created_at |
| `logs` | id, user_id, log_type, description, log_date, visibility, is_anonymous, created_at |
| `comments` | id, log_id, user_id, content, created_at |
| `books` | id, title, description, file_url, uploaded_by, created_at |
| `book_notes` | id, book_id, author_id, content, attachment_url, created_at |
| `tags` | tags, log_tags, book_tags |
| `notifications` | id, user_id, type, reference_id, is_read, created_at |

### Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
```
*(Disimpan di: Vercel / DigitalOcean Environment Variables)*

---

## 3. Peran Pengguna & Hierarki Akses

Fase 2 memperkenalkan sistem peran dan peringkat secara resmi:

| Peran | Kode | Deskripsi |
|---|---|---|
| Admin | A | Super User — akses penuh ke seluruh sistem |
| Teacher | T | Dapat meninjau log, mengelola peringkat member |
| Senior Member | S | Dapat membuat catatan pada buku, mengelola member di bawahnya |
| Intermediate Member | I | Akses member tingkat menengah |
| Member | M | Member standar |
| Read Only | RO | Pengguna yang ditangguhkan — hanya bisa melihat, tidak bisa berinteraksi |

### Aturan Manajemen Peran

- Hanya **Admin** yang dapat mengubah Admin lain menjadi **RO**.
- **Admin** dapat mengubah Teacher, Senior Member, Intermediate Member, dan Member menjadi **RO**.
- **Teacher** dan **Admin** dapat menetapkan/mengubah peringkat Member (S, I, M).
- **Admin** adalah satu-satunya pengguna yang dapat mengunggah buku ke perpustakaan.
- Log yang masih berstatus Draft bersifat privat — bahkan Admin tidak dapat mengaksesnya.

---

## 4. Fitur & Deliverables (Ruang Lingkup Fase 2)

### 4.1 Interactive Graph Dashboard (Deliverable 2.01)

**Deskripsi:** Visualisasi data log/pengalaman dalam bentuk node graf interaktif.

**Kebutuhan:**
- Setiap node merepresentasikan satu entri log.
- Pengguna dapat mengklik node untuk membuka detail log.
- Filter berdasarkan tipe log: `experience`, `insight`, `knowledge`, `question`.
- Filter berdasarkan visibilitas: `public` atau `only teacher`.

**Khusus untuk Teacher & Admin, fitur tambahan:**
- Memilih semua member untuk melihat total data visualisasi agregat.
- Memilih satu atau beberapa member untuk melihat data visualisasi mereka.
- Memfilter data berdasarkan rentang tanggal.
- Mengekspor data grafik ke file PDF.

**Teknologi:** Recharts (D3.js), kompatibel dengan Next.js / React.

---

### 4.2 Sistem Peringkat Lanjutan — Hierarki Belt (Deliverable 2.02)

**Deskripsi:** Implementasi sistem hierarki "Sabuk" (Belt) untuk Member.

**Kebutuhan:**
- Mendefinisikan tingkatan peringkat: Teacher (T), Senior Member (S), Intermediate Member (I), Member (M).
- Logika untuk menentukan akses konten/kelas berdasarkan peringkat.
- Admin dapat secara **manual** menetapkan atau mengubah peringkat Member.
- Kenaikan peringkat dilakukan **secara manual oleh Admin**, tidak otomatis.

---

### 4.3 Sistem Notifikasi Internal — In-App (Deliverable 2.03)

**Deskripsi:** Sistem notifikasi in-app untuk Teacher dan Member.

**Kebutuhan:**
- Teacher menerima notifikasi ketika ada log baru yang disubmit untuk ditinjau.
- Member menerima notifikasi ketika ada komentar baru pada log mereka.
- Semua pengguna menerima notifikasi ketika di-**@mention** dalam komentar atau diskusi menggunakan format `@username`.

---

### 4.4 Mode "View As" untuk Admin (Deliverable 2.04)

**Deskripsi:** Fitur toggle bagi Admin untuk melihat tampilan aplikasi dari perspektif peran/peringkat yang berbeda.

**Kebutuhan:**
- Admin dapat beralih tampilan ke peran mana pun (contoh: Member Baru vs. Senior Member).
- Berguna untuk pengujian dan QA akses berbasis peran dan visibilitas konten.

---

### 4.5 Sistem Akses Pengguna (Deliverable 2.05)

**Deskripsi:** Sistem hierarki lengkap dan logika kontrol akses berdasarkan peringkat.

**Kebutuhan:**
- Peran sesuai yang didefinisikan pada Bagian 3.
- Hanya Admin yang dapat menangguhkan pengguna (mengubah peran menjadi RO).
- Teacher dan Admin dapat menetapkan/mengubah sub-peringkat Member (S, I, M).
- Admin hanya dapat diubah menjadi RO oleh Admin lainnya.

---

### 4.6 Visibilitas Log Berdasarkan Peringkat & Interaksi Komentar (Deliverable 2.06)

**Deskripsi:** Aturan visibilitas untuk semua jenis log (experience, insight, knowledge, question) berdasarkan peringkat penulis. Pengaturan visibilitas juga menentukan peringkat member mana yang dapat berpartisipasi dalam utas komentar.

**Pilihan Visibilitas Berdasarkan Peran:**

| Peran | Pilihan Visibilitas yang Diizinkan |
|---|---|
| **Teacher** | Sesama Teacher saja / Teacher + Senior Member / Teacher + Intermediate Member / Teacher + Senior + Intermediate Member / Publik untuk semua |
| **Senior Member** | Teacher saja / Teacher + sesama Senior Member / Teacher + Senior + Intermediate Member / Publik untuk semua |
| **Intermediate Member** | Teacher saja / Teacher + Senior Member / Teacher + Senior + Intermediate Member / Publik untuk semua |
| **Member** | Teacher saja / Teacher + Senior Member / Publik untuk semua |

**Aturan Tambahan:**
- Semua member (kecuali Teacher dan Admin) dapat memposting secara **anonim** ke publik.
- Admin dapat mengakses **semua postingan** terlepas dari pengaturan visibilitas.
- Satu-satunya postingan yang tidak dapat diakses Admin adalah log yang masih berstatus **Draft** — draft bersifat privat hanya untuk pengguna tersebut.

---

### 4.7 Dashboard Utama (Deliverable 2.07)

**Deskripsi:** Halaman landing setelah login berhasil — pusat aktivitas utama pengguna.

**Konten:**
- **Bagian Pengumuman** (jika ada): Pengguna dengan peran A, T, S dapat menyematkan (pin) dan menurunkan (take down) pengumuman. Pengumuman bersifat publik dan dapat dilihat semua member.
- **Sapaan selamat datang** kepada pengguna yang login.
- **Log Publik Terbaru** yang diposting oleh member lain.
- Log yang memiliki **utas komentar terbaru**.

---

### 4.8 Sistem Notifikasi Eksternal — Email (Deliverable 2.08)

**Deskripsi:** Sistem notifikasi email + in-app yang mengikuti praktik standar saat ini.

**Notifikasi yang Aktif secara Default:**
- Teacher diberitahu ketika ada log baru yang disubmit untuk ditinjau.
- Semua pengguna diberitahu ketika ada pembaruan baru pada utas komentar yang melibatkan mereka.
- Semua pengguna diberitahu ketika ada pengumuman baru yang terlihat oleh mereka.

**Kontrol Pengguna:**
- Pengguna dapat memilih untuk opt-out dari notifikasi eksternal (email) kapan saja.

**Teknologi:** Resend (penyedia notifikasi email).

---

### 4.9 Repositori eBook Online / Perpustakaan Digital (Deliverable 2.09)

**Deskripsi:** Perpustakaan online terpusat untuk menyimpan ebook dan sumber belajar Sekolah.

**Kebutuhan:**
- Hanya **Admin** yang dapat mengunggah buku.
- Tipe file yang didukung: `pdf`, `epub`, `chm`, `htm`.
- Ukuran file buku maksimal: **200MB**.
- Pengguna dapat mencari katalog buku.
- Setiap buku dapat memiliki beberapa **catatan (notes)**.
- Hanya **Admin, Teacher, dan Senior Member** yang dapat melakukan CRUD catatan pada buku.
- Setiap catatan harus memiliki **tanggal pembuatan**.
- Pengguna (A, T, S) dapat mengunggah file lampiran kecil (maks **2MB**) sebagai catatan — format yang didukung: `png`, `jpg`, `pdf`.
- Semua Member dapat **mengunduh** file buku.
- Semua Member dapat **mengunduh semua catatan** yang terkait dengan sebuah buku.

---

### 4.10 Serah Terima Kode Sumber Penuh — "The Keys" (Deliverable 2.10)

**Deskripsi:** Penyerahan akses penuh seluruh aset proyek kepada Klien di akhir Fase 2.

**Mencakup:**
- Akses Git Repository.
- Kredensial Database.
- Transfer kepemilikan DigitalOcean Project.

---

### 4.11 Sistem Pencarian Lanjutan (Deliverable 2.11)

**Deskripsi:** Fitur pencarian lanjutan untuk meningkatkan kemudahan navigasi dan akses informasi.

**Pengguna dapat mencari:**
- Log pengalaman atau postingan diskusi.
- Judul atau isi log.
- Buku yang tersedia di Perpustakaan Digital.
- Catatan (notes) yang terkait dengan buku.
- Nama member dalam sistem.

**Filter yang tersedia:**
- Tipe log: `experience`, `insight`, `knowledge`, `question`.
- Rentang tanggal.
- Tingkat visibilitas log.

**Aturan Izin:** Hasil pencarian harus mengikuti aturan hak akses pengguna — pengguna hanya dapat melihat informasi yang diizinkan sesuai perannya.

---

### 4.12 Sistem Tagging untuk Log dan Perpustakaan (Deliverable 2.12)

**Deskripsi:** Sistem tagging untuk meningkatkan pengorganisasian dan kemudahan penemuan konten.

**Kebutuhan:**
- Pengguna dapat menambahkan tag pada log yang mereka buat.
- Admin dapat menambahkan atau mengelola tag untuk buku di Perpustakaan Digital.
- Pengguna dapat menelusuri log atau buku berdasarkan tag tertentu.

**Contoh Tag:** Meditation, Dream, Ritual, Philosophy, Study Material.

---

### 4.13 Direktori Member (Deliverable 2.13)

**Deskripsi:** Direktori member terdaftar yang dapat dilihat oleh pengguna yang telah login.

**Kebutuhan:**
- Menampilkan daftar member dengan informasi dasar: nama pengguna dan peringkat.
- Fitur pencarian untuk menemukan member tertentu.
- Akses terhadap informasi member harus mengikuti kebijakan privasi yang ditetapkan oleh Administrator.

---

### 4.14 Alat Administrasi Sistem (Deliverable 2.14)

**Deskripsi:** Alat administrasi bagi Admin untuk mengelola sistem secara efisien.

**Fitur:**
- Manajemen pengguna: melihat daftar pengguna, mengubah peringkat, atau menangguhkan akun.
- Manajemen pengumuman sistem.
- Moderasi konten apabila terdapat pelanggaran aturan komunitas.
- Pemantauan (monitoring) aktivitas dasar pengguna.

---

## 5. Asumsi Teknis

| # | Asumsi |
|---|---|
| 1 | Infrastruktur akan dimigrasikan dari Vercel (Fase 1) ke DigitalOcean (Droplet atau App Platform) untuk skalabilitas penuh. |
| 2 | Migrasi dan optimalisasi database menggunakan Supabase (Managed PostgreSQL) untuk menangani data yang lebih kompleks. |
| 3 | Library grafik akan menggunakan opsi standar (D3.js atau Recharts) yang kompatibel dengan React/Next.js. |
| 4 | Logika kenaikan peringkat dilakukan **secara manual oleh Admin** — tidak diotomasi oleh AI maupun sistem. |

---

## 6. API Routes (Backend)

Berdasarkan struktur folder proyek, berikut API routes yang diperlukan:

```
/app/api/auth/
/app/api/logs/
/app/api/comments/
/app/api/books/
/app/api/notifications/
```

Contoh dari referensi Tech Stack:
```
/app/api/log/create
/app/api/log/update
/app/api/comment/create
/app/api/book/upload
/app/api/notification/read
```

---

## 7. Struktur Folder Proyek

```
/app
  /dashboard
  /logs
  /books
  /members
  /admin
/app/api
  /auth
  /logs
  /comments
  /books
  /notifications
/components
  /ui
  /dashboard
  /logs
  /library
/lib
  supabaseClient.ts
  auth.ts
  permissions.ts
/types
/utils
```

---

## 8. Alur Pengembangan (Development Workflow)

- **Repository:** GitHub
- **Branch:** `main`, `development`, `feature/*`
- **Alur:** `feature branch` → Pull Request → Review → Merge ke `dev` → Deploy ke Vercel/DigitalOcean Preview

---

## 9. Timeline & Milestones

**Total Durasi: 90 Hari Kalender sejak Kick-off**

| Bagian | Milestone |
|---|---|
| Part 1 | Kick-off Fase 2 & Desain |
| Part 2 | Pengembangan Graf & Logika Peringkat |
| Part 3 | Notifikasi & Alat Admin |
| Part 4 | UAT Final & Pemeriksaan Keamanan |
| Part 5 | Serah Terima & Transfer "The Keys" |

---

## 10. Ketentuan Pembayaran

| Termin | Jumlah | Kondisi |
|---|---|---|
| Termin I | 500 CAD | Dibayarkan saat dimulainya Fase 2 |
| Termin II | 500 CAD | Dibayarkan setelah penyelesaian seluruh proyek dan serah terima kode sumber |
| **Total** | **1.000 CAD** | |

---

## 11. Kriteria Penerimaan

- Klien wajib melakukan **User Acceptance Testing (UAT)** dalam waktu **5 (lima) hari kerja** setelah penyerahan.
- Apabila tidak ada tanggapan tertulis dalam periode UAT, deliverables dianggap **DITERIMA (Deemed Accepted)**.

---

## 12. Arsitektur Keamanan

| Mekanisme | Detail |
|---|---|
| **Row Level Security (RLS)** | Diterapkan di level database via Supabase RLS (contoh: `logs.user_id = auth.uid()`) |
| **Pemeriksaan Akses Peran** | Member → hanya log milik sendiri; Teacher → log yang disubmit untuk ditinjau; Admin → akses penuh |
| **JWT Authentication** | Autentikasi berbasis token via Supabase Auth |
| **Validasi API Route** | Semua API route divalidasi di sisi server |
| **Batas Ukuran Upload** | Buku maks 200MB; Lampiran catatan maks 2MB |

---

## 13. Rencana Skalabilitas

Berdasarkan Tech Stack (ref. 1.15), arsitektur sistem memungkinkan penskalaan tanpa perombakan besar. Kemungkinan peningkatan di masa depan:

- Layanan backend yang didedikasikan
- Integrasi search engine (Meilisearch / Algolia)
- Horizontal scaling melalui infrastruktur DigitalOcean
- API rate limiting dan caching

---

*PRD dibuat berdasarkan: SOW Fase 2 (Ref. NSEW130126DEV2) & Tech Stack (Ref. NSEW130126TC) | © 2026 NSEW*
