// Pemetaan nilai domain yang konsisten antara API, Prisma enum, dan response klien
const ROLE = {
  ADMIN: 'Admin',
  CUSTOMER: 'Customer'
};

const STATUS_SLOT = {
  TERSEDIA: 'Tersedia',
  TERPESAN: 'Terpesan'
};

const STATUS_BOOKING = {
  MENUNGGU_PEMBAYARAN: 'Menunggu Pembayaran',
  TERKONFIRMASI: 'Terkonfirmasi',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan'
};

// Nama enum di Prisma untuk value yang mengandung spasi
const PRISMA_STATUS_BOOKING = {
  'Menunggu Pembayaran': 'Menunggu_Pembayaran',
  Terkonfirmasi: 'Terkonfirmasi',
  Selesai: 'Selesai',
  Dibatalkan: 'Dibatalkan'
};

const DISPLAY_STATUS_BOOKING = {
  Menunggu_Pembayaran: 'Menunggu Pembayaran',
  Terkonfirmasi: 'Terkonfirmasi',
  Selesai: 'Selesai',
  Dibatalkan: 'Dibatalkan'
};

const STATUS_PEMBAYARAN = {
  MENUNGGU_VERIFIKASI: 'Menunggu Verifikasi',
  LUNAS: 'Lunas',
  DITOLAK: 'Ditolak'
};

const PRISMA_STATUS_PEMBAYARAN = {
  'Menunggu Verifikasi': 'Menunggu_Verifikasi',
  Lunas: 'Lunas',
  Ditolak: 'Ditolak'
};

const DISPLAY_STATUS_PEMBAYARAN = {
  Menunggu_Verifikasi: 'Menunggu Verifikasi',
  Lunas: 'Lunas',
  Ditolak: 'Ditolak'
};

const METODE_PEMBAYARAN = ['Transfer Bank', 'E-Wallet', 'QRIS'];

module.exports = {
  ROLE,
  STATUS_SLOT,
  STATUS_BOOKING,
  PRISMA_STATUS_BOOKING,
  DISPLAY_STATUS_BOOKING,
  STATUS_PEMBAYARAN,
  PRISMA_STATUS_PEMBAYARAN,
  DISPLAY_STATUS_PEMBAYARAN,
  METODE_PEMBAYARAN
};
