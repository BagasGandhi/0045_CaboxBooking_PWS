const pembayaranRepository = require('../repositories/pembayaran.repository');
const bookingRepository = require('../repositories/booking.repository');
const AppError = require('../utils/AppError');
const { removeFileSafe } = require('../middlewares/upload.middleware');
const {
  ROLE,
  STATUS_BOOKING,
  STATUS_PEMBAYARAN,
  METODE_PEMBAYARAN,
  PRISMA_STATUS_BOOKING,
  PRISMA_STATUS_PEMBAYARAN,
  DISPLAY_STATUS_BOOKING,
  DISPLAY_STATUS_PEMBAYARAN
} = require('../constants/status');
const { toPembayaranResponse } = require('../utils/userResponse');

const STATUS_VALID = Object.values(STATUS_PEMBAYARAN);

const getAllPembayarans = async ({ search, metode, status } = {}, user) => {
  const where = {};

  if (metode && String(metode).trim() !== '') {
    if (!METODE_PEMBAYARAN.includes(metode)) {
      throw new AppError(400, 'Metode pembayaran tidak valid');
    }
    where.metode = metode;
  }

  if (status && String(status).trim() !== '') {
    if (!STATUS_VALID.includes(status)) {
      throw new AppError(400, 'Status pembayaran tidak valid');
    }
    where.status = PRISMA_STATUS_PEMBAYARAN[status];
  }

  const bookingFilter = {};
  if (user.role === ROLE.CUSTOMER) {
    bookingFilter.user_id = user.id;
  }
  if (search && String(search).trim() !== '') {
    bookingFilter.kode_booking = { contains: String(search).trim(), mode: 'insensitive' };
  }
  if (Object.keys(bookingFilter).length > 0) {
    where.booking = bookingFilter;
  }

  const list = await pembayaranRepository.findAll(where);
  return list.map(toPembayaranResponse);
};

const getPembayaranById = async (id, user) => {
  const pembayaran = await pembayaranRepository.findAccessible({
    id,
    userId: user.role === ROLE.CUSTOMER ? user.id : null
  });
  if (!pembayaran) {
    throw new AppError(404, 'Pembayaran tidak ditemukan');
  }
  return toPembayaranResponse(pembayaran);
};

const createPembayaran = async ({ booking_id, metode }, user, uploadedPath) => {
  if (!uploadedPath) {
    throw new AppError(400, 'Bukti pembayaran wajib diunggah (JPG/PNG, maksimal 2 MB)');
  }

  try {
    const booking = await bookingRepository.findAccessible({
      id: booking_id,
      userId: user.id,
      include: { paket: true }
    });
    if (!booking) {
      throw new AppError(404, 'Booking tidak ditemukan');
    }

    const bookingStatus = DISPLAY_STATUS_BOOKING[booking.status] || booking.status;
    if (bookingStatus !== STATUS_BOOKING.MENUNGGU_PEMBAYARAN) {
      throw new AppError(409, `Booking berstatus ${bookingStatus} tidak dapat dibayar`);
    }

    const menunggu = await pembayaranRepository.countByBookingAndStatus(
      booking.id,
      PRISMA_STATUS_PEMBAYARAN[STATUS_PEMBAYARAN.MENUNGGU_VERIFIKASI]
    );
    if (menunggu > 0) {
      throw new AppError(409, 'Pembayaran sebelumnya masih menunggu verifikasi Admin');
    }

    const created = await pembayaranRepository.create({
      booking_id: booking.id,
      metode,
      jumlah: booking.paket.harga,
      status: PRISMA_STATUS_PEMBAYARAN[STATUS_PEMBAYARAN.MENUNGGU_VERIFIKASI],
      bukti_bayar: uploadedPath
    });

    return toPembayaranResponse(created);
  } catch (error) {
    removeFileSafe(uploadedPath);
    throw error;
  }
};

const verifikasiPembayaran = async (id, { status, catatan_admin }) => {
  const updated = await pembayaranRepository.runTransaction(async (tx) => {
    const pembayaran = await tx.pembayaran.findUnique({ where: { id: Number(id) } });
    if (!pembayaran) {
      throw new AppError(404, 'Pembayaran tidak ditemukan');
    }

    const currentStatus = DISPLAY_STATUS_PEMBAYARAN[pembayaran.status] || pembayaran.status;
    if (currentStatus !== STATUS_PEMBAYARAN.MENUNGGU_VERIFIKASI) {
      throw new AppError(
        409,
        `Pembayaran berstatus ${currentStatus} tidak dapat diverifikasi lagi`
      );
    }

    if (status === STATUS_PEMBAYARAN.LUNAS) {
      const booking = await tx.booking.findUnique({ where: { id: pembayaran.booking_id } });
      const bookingStatus = DISPLAY_STATUS_BOOKING[booking.status] || booking.status;
      if (bookingStatus !== STATUS_BOOKING.MENUNGGU_PEMBAYARAN) {
        throw new AppError(
          409,
          `Booking berstatus ${bookingStatus}, pembayaran tidak dapat dilunasi`
        );
      }
      await tx.booking.update({
        where: { id: booking.id },
        data: { status: PRISMA_STATUS_BOOKING[STATUS_BOOKING.TERKONFIRMASI] }
      });
    }

    return tx.pembayaran.update({
      where: { id: pembayaran.id },
      data: {
        status: PRISMA_STATUS_PEMBAYARAN[status],
        catatan_admin: catatan_admin ? String(catatan_admin).trim() : null
      }
    });
  });

  return toPembayaranResponse(updated);
};

const deletePembayaran = async (id) => {
  const pembayaran = await pembayaranRepository.findById(id);
  if (!pembayaran) {
    throw new AppError(404, 'Pembayaran tidak ditemukan');
  }

  const currentStatus = DISPLAY_STATUS_PEMBAYARAN[pembayaran.status] || pembayaran.status;
  if (currentStatus !== STATUS_PEMBAYARAN.DITOLAK) {
    throw new AppError(409, 'Hanya pembayaran berstatus Ditolak yang dapat dihapus');
  }

  await pembayaranRepository.deleteById(pembayaran.id);
  removeFileSafe(pembayaran.bukti_bayar);
};

module.exports = {
  getAllPembayarans,
  getPembayaranById,
  createPembayaran,
  verifikasiPembayaran,
  deletePembayaran
};
