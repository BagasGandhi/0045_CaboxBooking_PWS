# PWS_CaboxBooking — Cabox Booking RESTful API (UCP 2 Web Service)

Adaptasi dan pengembangan lanjutan dari project PAM `0045_API_CaboxBooking` untuk memenuhi seluruh kriteria rubrik **UCP 2 Pengembangan Web Service (TI30304 / CPL05)**.

## Tech Stack
- **Runtime & Framework:** Node.js, Express 4
- **Database & ORM:** PostgreSQL + Prisma 6 (migration & seed)
- **Arsitektur:** Layered Architecture (`routes → middlewares → controllers → services → repositories`)
- **Validasi & Error Handling:** Zod + custom `AppError` + global error handler + response envelope standar (`{ success, message, data/errors }`)
- **Keamanan:** `bcrypt`, JWT (Access & Refresh token + SHA-256 hash + rotation + revocation), RBAC (`Admin` & `Customer`), `helmet`, `cors`, `express-rate-limit`
- **API Gateway:** Vercel Middleware (`gateway/middleware.js`) + proxy (`gateway/api/proxy.js`)
- **Testing:** Jest + Supertest (unit & integration test + coverage)
- **Deployment:** Tailscale + VPS + PM2 (`deploy/ecosystem.config.js`) + Nginx (`deploy/nginx.conf`)

## Perbandingan dengan Repo PAM (`0045_API_CaboxBooking`)
| Area | PAM | PWS (Repo Ini) |
|---|---|---|
| Database | MySQL + Sequelize (`db:sync`) | **PostgreSQL + Prisma** (`prisma migrate` + `seed.js`) |
| Arsitektur | Logic & query di Controller | **Layered:** `routes → middlewares → controllers → services → repositories` |
| Validasi | Helper manual per controller | **Zod schema middleware** terpusat |
| Response & Error | Beragam `{ message, data }` | **Envelope konsisten** `{ success, message, data/errors }` + `AppError` |
| Security tambahan | Auth/JWT/RBAC | + `helmet`, `cors`, `express-rate-limit`, **Vercel API Gateway** |
| Testing | Belum ada | **Jest + Supertest** (unit & integration) |
| Deployment | Localhost/XAMPP | **PM2, Nginx, Tailscale guide, Vercel Gateway** |
| Docs | README singkat | **Postman Collection** + README lengkap + Deployment Guide |

## Struktur Folder
```text
src/
├── app.js            # Konfigurasi Express (terpisah dari server.js untuk testing)
├── server.js         # Entrypoint HTTP server + graceful shutdown
├── config/           # env.js, prisma.js
├── constants/        # Role, status enum & mapping Prisma
├── validators/       # Zod schemas
├── middlewares/      # auth (JWT/RBAC), validate, rateLimit, upload, error
├── routes/           # Definisi endpoint & wiring middleware
├── controllers/      # Layer HTTP tipis
├── services/         # Layer business logic
├── repositories/     # Layer akses data Prisma
└── utils/            # AppError, response, token, userResponse
prisma/               # schema.prisma, migrations/, seed.js
gateway/              # Vercel Middleware + serverless proxy
tests/                # unit/ dan integration/ (Jest + Supertest)
deploy/               # PM2 ecosystem.config.js, nginx.conf, DEPLOYMENT_GUIDE.md
docs/                 # PWS_CaboxBooking.postman_collection.json
```

## Menjalankan Secara Lokal
```bash
cp .env.example .env
# Sesuaikan DATABASE_URL PostgreSQL & JWT secrets di .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Cek server: `GET http://localhost:3000/health`

## Menjalankan Pengujian
```bash
npm test                 # Semua unit & integration test
npm run test:unit        # Hanya unit test
npm run test:integration # Hanya integration test
npm run test:coverage    # Test + laporan coverage
```

## Dokumentasi API & Deployment
- Postman Collection: [`docs/PWS_CaboxBooking.postman_collection.json`](./docs/PWS_CaboxBooking.postman_collection.json)
- Panduan Tailscale + VPS + PM2 + Nginx + Vercel Gateway: [`deploy/DEPLOYMENT_GUIDE.md`](./deploy/DEPLOYMENT_GUIDE.md)
