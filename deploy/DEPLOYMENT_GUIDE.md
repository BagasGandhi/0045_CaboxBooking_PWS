# Panduan Deployment End-to-End (CPMK 5)

Arsitektur deployment:
`Client (Postman / Mobile App) → Vercel API Gateway (Middleware + Rate Limit + Proxy) → VPS (Nginx Reverse Proxy + PM2 + Express API) → PostgreSQL`  
Akses privat/administrasi server diamankan melalui **Tailscale**.

## 1. Persiapan VPS & Tailscale
```bash
# Install Tailscale di VPS (Ubuntu/Debian)
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up

# Cek IP privat Tailscale VPS
tailscale ip -4
```
Catat IP Tailscale VPS untuk akses SSH privat dan pengujian internal antar perangkat dalam tailnet.

## 2. Install PostgreSQL, Node.js, PM2, & Nginx
```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib nginx git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

Buat database PostgreSQL:
```bash
sudo -u postgres psql
CREATE DATABASE cabox_booking;
CREATE USER cabox_user WITH PASSWORD 'GANTI_PASSWORD_KUAT';
GRANT ALL PRIVILEGES ON DATABASE cabox_booking TO cabox_user;
\q
```

## 3. Deploy Backend API di VPS
```bash
git clone <URL_REPO_PWS_KAMU> pws-cabox-booking
cd pws-cabox-booking
cp .env.example .env
# Edit .env: isi DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, ADMIN_*
npm ci --omit=dev
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed

# Jalankan dengan PM2
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup
```

Verifikasi lokal di VPS:
```bash
curl http://127.0.0.1:3000/health
```

## 4. Konfigurasi Nginx Reverse Proxy
```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/cabox-api
sudo nano /etc/nginx/sites-available/cabox-api   # sesuaikan server_name
sudo ln -s /etc/nginx/sites-available/cabox-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```
*(Opsional: pasang SSL dengan Certbot `sudo certbot --nginx -d api.cabox.example.com`.)*

## 5. Deploy Vercel API Gateway
1. Import folder `gateway/` sebagai project terpisah di **Vercel** (set *Root Directory* = `gateway`).
2. Tambahkan Environment Variable di Vercel:
   - `BACKEND_URL`: URL HTTPS VPS/Nginx (atau URL Tailscale Funnel bila digunakan)
   - `ALLOWED_ORIGIN`: `*` atau domain client
3. Deploy dan uji endpoint:
   - `GET https://<gateway-kamu>.vercel.app/health`
   - `POST https://<gateway-kamu>.vercel.app/api/auth/login`
   - `GET https://<gateway-kamu>.vercel.app/api/pakets` (tanpa token → harus ditolak `401` oleh Gateway Middleware)
