-- CreateEnum
CREATE TYPE "Role" AS ENUM ('Admin', 'Customer');

-- CreateEnum
CREATE TYPE "StatusSlot" AS ENUM ('Tersedia', 'Terpesan');

-- CreateEnum
CREATE TYPE "StatusBooking" AS ENUM ('Menunggu Pembayaran', 'Terkonfirmasi', 'Selesai', 'Dibatalkan');

-- CreateEnum
CREATE TYPE "StatusPembayaran" AS ENUM ('Menunggu Verifikasi', 'Lunas', 'Ditolak');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'Customer',
    "refresh_token" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pakets" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "durasi_menit" INTEGER NOT NULL,
    "harga" INTEGER NOT NULL,
    "deskripsi" TEXT,
    "foto" VARCHAR(255),

    CONSTRAINT "pakets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jadwals" (
    "id" SERIAL NOT NULL,
    "tanggal" VARCHAR(10) NOT NULL,
    "jam_mulai" VARCHAR(8) NOT NULL,
    "jam_selesai" VARCHAR(8) NOT NULL,
    "lokasi" VARCHAR(100) NOT NULL,
    "status" "StatusSlot" NOT NULL DEFAULT 'Tersedia',

    CONSTRAINT "jadwals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" SERIAL NOT NULL,
    "kode_booking" VARCHAR(20) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "paket_id" INTEGER NOT NULL,
    "jadwal_id" INTEGER NOT NULL,
    "status" "StatusBooking" NOT NULL DEFAULT 'Menunggu Pembayaran',
    "catatan" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayarans" (
    "id" SERIAL NOT NULL,
    "booking_id" INTEGER NOT NULL,
    "metode" VARCHAR(50) NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "status" "StatusPembayaran" NOT NULL DEFAULT 'Menunggu Verifikasi',
    "bukti_bayar" VARCHAR(255) NOT NULL,
    "catatan_admin" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pembayarans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "jadwals_tanggal_lokasi_idx" ON "jadwals"("tanggal", "lokasi");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_kode_booking_key" ON "bookings"("kode_booking");

-- CreateIndex
CREATE INDEX "bookings_user_id_idx" ON "bookings"("user_id");

-- CreateIndex
CREATE INDEX "bookings_paket_id_idx" ON "bookings"("paket_id");

-- CreateIndex
CREATE INDEX "bookings_jadwal_id_idx" ON "bookings"("jadwal_id");

-- CreateIndex
CREATE INDEX "pembayarans_booking_id_idx" ON "pembayarans"("booking_id");

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_paket_id_fkey" FOREIGN KEY ("paket_id") REFERENCES "pakets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_jadwal_id_fkey" FOREIGN KEY ("jadwal_id") REFERENCES "jadwals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayarans" ADD CONSTRAINT "pembayarans_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
