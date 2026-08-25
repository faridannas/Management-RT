# Sistem Administrasi RT & Pengelolaan Iuran Bulanan Perumahan Elite

Aplikasi web untuk pengelolaan administrasi keuangan dan pendataan warga di lingkungan perumahan elite. Terdiri dari REST API backend (Laravel) dan SPA frontend (React).

## Tech Stack

- **Backend:** Laravel 10+, PHP 8.2+, MySQL 8.0+, Sanctum Auth
- **Frontend:** React 19, Vite, Tailwind CSS v4, Recharts, Axios

## Prerequisites

- PHP 8.2+ dengan extensions: mbstring, xml, ctype, json, bcmath, pdo, pdo_mysql
- Composer (https://getcomposer.org)
- Node.js 18+ & npm (https://nodejs.org)
- MySQL 8.0+

## Instalasi & Setup

### Langkah 1 — Database MySQL

Buka MySQL CLI atau GUI (phpMyAdmin, MySQL Workbench, dll) dan jalankan:

```sql
CREATE DATABASE rt_elite_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'rt_user'@'localhost' IDENTIFIED BY 'password_rt_123';
GRANT ALL PRIVILEGES ON rt_elite_db.* TO 'rt_user'@'localhost';
FLUSH PRIVILEGES;
```

### Langkah 2 — Backend (Laravel API)

```bash
# 1. Masuk folder backend
cd rt-backend

# 2. Install dependency PHP
composer install

# 3. Salin environment file
cp .env.example .env

# 4. Generate Application Key
php artisan key:generate
```

**Penting:** Buka file `.env` dan ubah konfigurasi database dari SQLite ke MySQL:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rt_elite_db
DB_USERNAME=rt_user
DB_PASSWORD=password_rt_123
```

Lalu jalankan:

```bash
# 5. Jalankan Migrasi Database dan Seeder (membuat admin + 20 rumah)
php artisan migrate --seed

# 6. Buat symlink untuk penyimpanan foto KTP
php artisan storage:link

# 7. Jalankan server backend di port 8000
php artisan serve --port=8000
```

Backend sekarang berjalan di `http://localhost:8000`.

### Langkah 3 — Frontend (React SPA)

Buka terminal baru:

```bash
# 1. Masuk folder frontend
cd rt-frontend

# 2. Install dependency Node.js
npm install

# 3. Jalankan frontend development server
npm run dev
```

Frontend berjalan di `http://localhost:5173`. Semua request `/api` akan otomatis di-proxy ke backend di port 8000 (konfigurasi sudah ada di `vite.config.js`).

## Kredensial Login

| Field    | Value                  |
|----------|------------------------|
| Email    | `admin@rt-elite.com`   |
| Password | `password123`          |

## Fitur Utama

- **Dashboard** — Ringkasan data, grafik arus kas & saldo kumulatif 12 bulan
- **Data Rumah** — Grid 20 unit rumah, assign/vacate penghuni, histori penghuni & pembayaran
- **Penghuni** — CRUD data warga, upload foto KTP
- **Transaksi Iuran** — Pembayaran iuran satpam (Rp 100.000/bulan) & kebersihan (Rp 15.000/bulan), opsi multi-bulan
- **Pengeluaran RT** — Pencatatan pengeluaran operasional & insidental
