const { z } = require('zod');
const { ROLE, STATUS_BOOKING, STATUS_PEMBAYARAN, METODE_PEMBAYARAN } = require('../constants/status');

const positiveInt = (label) =>
  z.coerce
    .number({ invalid_type_error: `${label} harus berupa angka` })
    .int(`${label} harus berupa bilangan bulat`)
    .positive(`${label} harus lebih dari 0`);

const idParamSchema = z.object({
  id: positiveInt('ID')
});

// Auth
const registerSchema = z
  .object({
    nama: z.string().trim().min(1, 'Nama wajib diisi').max(100, 'Nama maksimal 100 karakter'),
    email: z.string().trim().toLowerCase().email('Format email tidak valid').max(100),
    password: z.string().min(6, 'Kata sandi minimal 6 karakter').max(100),
    konfirmasi_password: z.string().min(1, 'Konfirmasi kata sandi wajib diisi')
  })
  .refine((data) => data.password === data.konfirmasi_password, {
    message: 'Konfirmasi kata sandi tidak sama',
    path: ['konfirmasi_password']
  });

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi')
});

const refreshSchema = z.object({
  refresh_token: z.string().trim().min(1, 'Refresh token wajib dikirim')
});

// Profile
const updateProfileSchema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi').max(100, 'Nama maksimal 100 karakter')
});

// Users (Admin)
const createUserSchema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi').max(100),
  email: z.string().trim().toLowerCase().email('Format email tidak valid').max(100),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter').max(100),
  role: z.enum([ROLE.ADMIN, ROLE.CUSTOMER], {
    errorMap: () => ({ message: 'Role harus Admin atau Customer' })
  })
});

const updateUserSchema = z.object({
  nama: z.string().trim().min(1, 'Nama wajib diisi').max(100),
  email: z.string().trim().toLowerCase().email('Format email tidak valid').max(100),
  role: z.enum([ROLE.ADMIN, ROLE.CUSTOMER], {
    errorMap: () => ({ message: 'Role harus Admin atau Customer' })
  })
});

// Paket
const paketSchema = z.object({
  nama: z.string().trim().min(1, 'Nama paket wajib diisi').max(100),
  durasi_menit: positiveInt('Durasi'),
  harga: positiveInt('Harga'),
  deskripsi: z.string().trim().optional().nullable()
});

// Jadwal
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const normalizeTime = (t) => (t.length === 5 ? `${t}:00` : t);

const jadwalSchema = z
  .object({
    tanggal: z.string().trim().regex(DATE_REGEX, 'Format tanggal harus YYYY-MM-DD'),
    jam_mulai: z.string().trim().regex(TIME_REGEX, 'Format jam mulai harus HH:mm atau HH:mm:ss'),
    jam_selesai: z.string().trim().regex(TIME_REGEX, 'Format jam selesai harus HH:mm atau HH:mm:ss'),
    lokasi: z.string().trim().min(1, 'Lokasi/booth wajib diisi').max(100)
  })
  .refine((data) => normalizeTime(data.jam_selesai) > normalizeTime(data.jam_mulai), {
    message: 'Jam selesai harus setelah jam mulai',
    path: ['jam_selesai']
  });

// Booking
const createBookingSchema = z.object({
  paket_id: positiveInt('Paket'),
  jadwal_id: positiveInt('Slot jadwal'),
  catatan: z.string().trim().max(255, 'Catatan maksimal 255 karakter').optional().nullable()
});

const updateBookingStatusSchema = z.object({
  status: z.enum(Object.values(STATUS_BOOKING), {
    errorMap: () => ({ message: 'Status Booking tidak valid' })
  })
});

// Pembayaran
const createPembayaranSchema = z.object({
  booking_id: positiveInt('Booking'),
  metode: z.enum(METODE_PEMBAYARAN, {
    errorMap: () => ({ message: 'Metode pembayaran harus Transfer Bank, E-Wallet, atau QRIS' })
  })
});

const verifikasiPembayaranSchema = z
  .object({
    status: z.enum([STATUS_PEMBAYARAN.LUNAS, STATUS_PEMBAYARAN.DITOLAK], {
      errorMap: () => ({ message: 'Status harus Lunas atau Ditolak' })
    }),
    catatan_admin: z.string().trim().max(255, 'Catatan maksimal 255 karakter').optional().nullable()
  })
  .refine(
    (data) =>
      data.status !== STATUS_PEMBAYARAN.DITOLAK ||
      (data.catatan_admin && data.catatan_admin.trim().length > 0),
    {
      message: 'Alasan penolakan wajib diisi',
      path: ['catatan_admin']
    }
  );

module.exports = {
  idParamSchema,
  registerSchema,
  loginSchema,
  refreshSchema,
  updateProfileSchema,
  createUserSchema,
  updateUserSchema,
  paketSchema,
  jadwalSchema,
  normalizeTime,
  createBookingSchema,
  updateBookingStatusSchema,
  createPembayaranSchema,
  verifikasiPembayaranSchema
};
