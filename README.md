# 0045_CaboxBooking_PWS — Cabox Booking RESTful API

Backend RESTful API untuk aplikasi **Cabox Booking** (reservasi dan manajemen studio photobox), Project Akhir mata kuliah **Pengembangan Web Service (PWS)** yang diadaptasi dari project Pengembangan Aplikasi Mobile (`0045_API_CaboxBooking`).

## Fitur & Progress
- **Authentication & Authorization:** Register, Login, Refresh Token (SHA-256 hash + rotasi), Logout (revoke token), `bcrypt`, JWT Bearer Auth, dan RBAC (`Admin` & `Customer`).
- **5 Entitas Berelasi:** `users`, `pakets`, `jadwals`, `bookings`, `pembayarans`.
- **5 Fitur CRUDS Lengkap (Create, Read, Update, Delete, Search):**
  - `/api/users` — Manajemen pengguna (Admin)
  - `/api/pakets` — Paket photobox + upload foto (Multer)
  - `/api/jadwals` — Slot jadwal & validasi anti bentrok
  - `/api/bookings` — Pemesanan sesi dengan transaksi atomik & anti *double booking*
  - `/api/pembayarans` — Unggah bukti bayar (Multer) & verifikasi Admin
- **Dokumentasi Swagger / OpenAPI:** Tersedia di `/api-docs` dan `/api-docs.json`.
- **Keamanan & Arsitektur:** Layered Architecture (`routes → middlewares → controllers → services → repositories`), validasi Zod, `helmet`, `cors`, `express-rate-limit`, custom `AppError`, global error handler.
- **Testing:** Jest + Supertest (8 test suite, unit & integration test).

---

## 1. Menjalankan di Lokal

### Prasyarat
- Node.js v18+ (disarankan v20+)
- PostgreSQL (lokal atau cloud seperti Supabase)

### Langkah Menjalankan
```bash
# 1. Clone repository
git clone https://github.com/BagasGandhi/0045_CaboxBooking_PWS.git
cd 0045_CaboxBooking_PWS

# 2. Install dependency
npm install

# 3. Salin file environment dan sesuaikan isinya
cp .env.example .env
# Isi DATABASE_URL PostgreSQL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, dan ADMIN_*

# 4. Generate Prisma Client, jalankan migrasi, dan seed data awal
npx prisma generate
npm run prisma:migrate
npm run prisma:seed

# 5. Jalankan server development
npm run dev
```

Verifikasi server berjalan:
- Root info: `GET http://localhost:3000/`
- Health check: `GET http://localhost:3000/health`
- Swagger UI: `http://localhost:3000/api-docs`

---

## 2. Pengujian melalui Swagger UI

1. Buka **`http://localhost:3000/api-docs`** (atau **`https://<url-vercel-kamu>/api-docs`** untuk versi online).
2. Buka grup **Auth** → **`POST /api/auth/login`** → klik **Try it out** → masukkan email & password Admin (sesuai `.env`) atau akun Customer hasil register → klik **Execute**.
3. Salin nilai `data.access_token` dari response JSON.
4. Klik tombol **Authorize** (ikon gembok di kanan atas Swagger UI) → tempel token tersebut (tanpa mengetik kata `Bearer`) → klik **Authorize** → **Close**.
5. Sekarang seluruh protected endpoint (`/api/profile`, `/api/users`, `/api/pakets`, `/api/jadwals`, `/api/bookings`, `/api/pembayarans`) dapat langsung diuji dari Swagger UI.

---

## 3. Requirement

### Functional Requirements
- Register, login, JWT access token, dan refresh token.
- Role-Based Access Control (RBAC): `Admin` dan `Customer`.
- Minimal 4 entitas saling berelasi (**5 entitas:** `users`, `pakets`, `jadwals`, `bookings`, `pembayarans`).
- Minimal 5 fitur dengan **CRUDS** lengkap (Create, Read, Update, Delete, Search).
- RESTful API dengan response JSON envelope standar (`{ success, message, data/errors }`).
- Upload & akses file gambar via backend menggunakan Multer (opsional).

### Technical Requirements
- **Backend:** Node.js & Express.js
- **Database:** PostgreSQL (lokal / Supabase)
- **ORM:** Prisma 6 (migration & seed)
- **Security:** JWT, `bcrypt`, RBAC middleware, `helmet`, `cors`, `express-rate-limit`
- **Validation & Error Handling:** Zod schema validation + custom `AppError` + global error handler
- **Architecture:** `routes`, `middlewares`, `controllers`, `services`, `repositories`
- **API Docs:** Swagger / OpenAPI 3.0 di `/api-docs` & Postman Collection di `docs/`
- **Deployment:** Vercel (root `vercel.json` + `api/index.js` untuk backend langsung)

### Pengujian Otomatis
```bash
npm test                 # Jalankan semua test (Jest + Supertest)
npm run test:coverage    # Jalankan test dengan laporan coverage
```
