const jadwalRepository = require('../repositories/jadwal.repository');
const AppError = require('../utils/AppError');
const { ROLE, STATUS_SLOT } = require('../constants/status');
const { normalizeTime } = require('../validators/schemas');

const getTodayWIB = () => {
  const nowWib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return nowWib.toISOString().slice(0, 10);
};

const getAllJadwals = async ({ tanggal, lokasi } = {}, user) => {
  const where = {};

  if (lokasi && String(lokasi).trim() !== '') {
    where.lokasi = { contains: String(lokasi).trim(), mode: 'insensitive' };
  }

  if (user.role === ROLE.CUSTOMER) {
    const today = getTodayWIB();
    where.status = STATUS_SLOT.TERSEDIA;

    if (tanggal && String(tanggal).trim() !== '') {
      const tgl = String(tanggal).trim();
      if (tgl < today) {
        return [];
      }
      where.tanggal = tgl;
    } else {
      where.tanggal = { gte: today };
    }
  } else if (tanggal && String(tanggal).trim() !== '') {
    where.tanggal = String(tanggal).trim();
  }

  return jadwalRepository.findAll(where);
};

const getJadwalById = async (id) => {
  const jadwal = await jadwalRepository.findById(id);
  if (!jadwal) {
    throw new AppError(404, 'Jadwal tidak ditemukan');
  }
  return jadwal;
};

const createJadwal = async ({ tanggal, jam_mulai, jam_selesai, lokasi }) => {
  const data = {
    tanggal: tanggal.trim(),
    jam_mulai: normalizeTime(jam_mulai.trim()),
    jam_selesai: normalizeTime(jam_selesai.trim()),
    lokasi: lokasi.trim(),
    status: STATUS_SLOT.TERSEDIA
  };

  const bentrok = await jadwalRepository.findOverlap(data);
  if (bentrok) {
    throw new AppError(
      409,
      'Rentang waktu tumpang tindih dengan slot lain pada tanggal dan lokasi yang sama'
    );
  }

  return jadwalRepository.create(data);
};

const updateJadwal = async (id, { tanggal, jam_mulai, jam_selesai, lokasi }) => {
  const jadwal = await jadwalRepository.findById(id);
  if (!jadwal) {
    throw new AppError(404, 'Jadwal tidak ditemukan');
  }

  if (jadwal.status === STATUS_SLOT.TERPESAN) {
    throw new AppError(409, 'Slot yang berstatus Terpesan tidak dapat diubah');
  }

  const data = {
    tanggal: tanggal.trim(),
    jam_mulai: normalizeTime(jam_mulai.trim()),
    jam_selesai: normalizeTime(jam_selesai.trim()),
    lokasi: lokasi.trim()
  };

  const bentrok = await jadwalRepository.findOverlap({ ...data, excludeId: jadwal.id });
  if (bentrok) {
    throw new AppError(
      409,
      'Rentang waktu tumpang tindih dengan slot lain pada tanggal dan lokasi yang sama'
    );
  }

  return jadwalRepository.updateById(id, data);
};

const deleteJadwal = async (id) => {
  const jadwal = await jadwalRepository.findById(id);
  if (!jadwal) {
    throw new AppError(404, 'Jadwal tidak ditemukan');
  }

  if (jadwal.status === STATUS_SLOT.TERPESAN) {
    throw new AppError(409, 'Slot yang berstatus Terpesan tidak dapat dihapus');
  }

  const jumlahBooking = await jadwalRepository.countBookingsByJadwalId(jadwal.id);
  if (jumlahBooking > 0) {
    throw new AppError(
      409,
      'Slot tidak dapat dihapus karena masih direferensikan oleh data Booking'
    );
  }

  await jadwalRepository.deleteById(jadwal.id);
};

module.exports = {
  getAllJadwals,
  getJadwalById,
  createJadwal,
  updateJadwal,
  deleteJadwal
};
