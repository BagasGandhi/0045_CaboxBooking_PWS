const bookingRepository = require('../repositories/booking.repository');
const AppError = require('../utils/AppError');
const {
  ROLE,
  STATUS_BOOKING,
  STATUS_SLOT,
  PRISMA_STATUS_BOOKING,
  DISPLAY_STATUS_BOOKING
} = require('../constants/status');
const { toBookingResponse } = require('../utils/userResponse');

const STATUS_VALID = Object.values(STATUS_BOOKING);

const sesiSudahMulai = (jadwal) => {
  const mulai = new Date(`${jadwal.tanggal}T${jadwal.jam_mulai}+07:00`);
  return mulai.getTime() <= Date.now();
};

const generateKodeBooking = async (tx) => {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const tgl = wib.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `BK${tgl}-`;

  const terakhir = await bookingRepository.findLastKodeByPrefix(tx, prefix);
  const urut = terakhir ? parseInt(terakhir.kode_booking.slice(prefix.length), 10) + 1 : 1;
  return `${prefix}${String(urut).padStart(4, '0')}`;
};

const getAllBookings = async ({ search, tanggal, status, nama } = {}, user) => {
  const where = {};

  if (user.role === ROLE.CUSTOMER) {
    where.user_id = user.id;
  }
  if (search && String(search).trim() !== '') {
    where.kode_booking = { contains: String(search).trim(), mode: 'insensitive' };
  }
  if (status && String(status).trim() !== '') {
    if (!STATUS_VALID.includes(status)) {
      throw new AppError(400, 'Status Booking tidak valid');
    }
    where.status = PRISMA_STATUS_BOOKING[status];
  }
  if (tanggal && String(tanggal).trim() !== '') {
    where.jadwal = { tanggal: String(tanggal).trim() };
  }
  if (user.role === ROLE.ADMIN && nama && String(nama).trim() !== '') {
    where.user = { nama: { contains: String(nama).trim(), mode: 'insensitive' } };
  }

  const bookings = await bookingRepository.findAll(where);
  return bookings.map(toBookingResponse);
};

const getBookingById = async (id, user) => {
  const booking = await bookingRepository.findAccessible({
    id,
    userId: user.role === ROLE.CUSTOMER ? user.id : null
  });
  if (!booking) {
    throw new AppError(404, 'Booking tidak ditemukan');
  }
  return toBookingResponse(booking);
};

const createBooking = async ({ paket_id, jadwal_id, catatan }, user) => {
  const result = await bookingRepository.runTransaction(async (tx) => {
    const paket = await tx.paket.findUnique({ where: { id: Number(paket_id) } });
    if (!paket) {
      throw new AppError(404, 'Paket tidak ditemukan');
    }

    const jadwal = await tx.jadwal.findUnique({ where: { id: Number(jadwal_id) } });
    if (!jadwal) {
      throw new AppError(404, 'Slot jadwal tidak ditemukan');
    }
    if (jadwal.status !== STATUS_SLOT.TERSEDIA) {
      throw new AppError(409, 'Slot sudah dipesan, silakan pilih slot lain');
    }
    if (sesiSudahMulai(jadwal)) {
      throw new AppError(400, 'Slot tersebut sudah lewat waktunya');
    }

    // Atomic conditional update mencegah race condition / double booking
    const locked = await tx.jadwal.updateMany({
      where: { id: jadwal.id, status: STATUS_SLOT.TERSEDIA },
      data: { status: STATUS_SLOT.TERPESAN }
    });
    if (locked.count === 0) {
      throw new AppError(409, 'Slot sudah dipesan, silakan pilih slot lain');
    }

    const kodeBooking = await generateKodeBooking(tx);
    const created = await tx.booking.create({
      data: {
        kode_booking: kodeBooking,
        user_id: user.id,
        paket_id: paket.id,
        jadwal_id: jadwal.id,
        status: PRISMA_STATUS_BOOKING[STATUS_BOOKING.MENUNGGU_PEMBAYARAN],
        catatan: catatan ? String(catatan).trim() : null
      },
      include: bookingRepository.defaultInclude
    });

    return { ...toBookingResponse(created), total_harga: paket.harga };
  });

  return result;
};

const batalkanBooking = async (id, user) => {
  const updated = await bookingRepository.runTransaction(async (tx) => {
    const booking = await tx.booking.findFirst({
      where: {
        id: Number(id),
        ...(user.role === ROLE.CUSTOMER ? { user_id: user.id } : {})
      },
      include: { jadwal: true }
    });

    if (!booking) {
      throw new AppError(404, 'Booking tidak ditemukan');
    }

    const currentStatus = DISPLAY_STATUS_BOOKING[booking.status] || booking.status;
    const bisaDibatalkan = [
      STATUS_BOOKING.MENUNGGU_PEMBAYARAN,
      STATUS_BOOKING.TERKONFIRMASI
    ].includes(currentStatus);

    if (!bisaDibatalkan) {
      throw new AppError(409, `Booking berstatus ${currentStatus} tidak dapat dibatalkan`);
    }

    if (sesiSudahMulai(booking.jadwal)) {
      throw new AppError(409, 'Booking tidak dapat dibatalkan karena sesi sudah dimulai');
    }

    const cancelled = await tx.booking.update({
      where: { id: booking.id },
      data: { status: PRISMA_STATUS_BOOKING[STATUS_BOOKING.DIBATALKAN] }
    });

    await tx.jadwal.update({
      where: { id: booking.jadwal_id },
      data: { status: STATUS_SLOT.TERSEDIA }
    });

    return cancelled;
  });

  return toBookingResponse(updated);
};

const updateStatusBooking = async (id, { status }, user) => {
  if (status === STATUS_BOOKING.DIBATALKAN) {
    return batalkanBooking(id, user);
  }

  const booking = await bookingRepository.findById(id);
  if (!booking) {
    throw new AppError(404, 'Booking tidak ditemukan');
  }

  const currentStatus = DISPLAY_STATUS_BOOKING[booking.status] || booking.status;
  const diizinkan =
    currentStatus === STATUS_BOOKING.TERKONFIRMASI && status === STATUS_BOOKING.SELESAI;

  if (!diizinkan) {
    throw new AppError(
      409,
      `Perubahan status dari ${currentStatus} ke ${status} tidak diizinkan`
    );
  }

  const updated = await bookingRepository.updateById(id, {
    status: PRISMA_STATUS_BOOKING[status]
  });
  return toBookingResponse(updated);
};

const deleteBooking = async (id) => {
  const booking = await bookingRepository.findById(id);
  if (!booking) {
    throw new AppError(404, 'Booking tidak ditemukan');
  }

  const currentStatus = DISPLAY_STATUS_BOOKING[booking.status] || booking.status;
  if (currentStatus !== STATUS_BOOKING.DIBATALKAN) {
    throw new AppError(409, 'Hanya Booking berstatus Dibatalkan yang dapat dihapus');
  }

  await bookingRepository.deleteById(booking.id);
};

module.exports = {
  getAllBookings,
  getBookingById,
  createBooking,
  batalkanBooking,
  updateStatusBooking,
  deleteBooking,
  sesiSudahMulai
};
