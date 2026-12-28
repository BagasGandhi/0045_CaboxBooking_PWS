const paketRepository = require('../repositories/paket.repository');
const AppError = require('../utils/AppError');
const { removeFileSafe } = require('../middlewares/upload.middleware');

const getAllPakets = async ({ search } = {}) => {
  return paketRepository.findAll({
    search: search ? String(search).trim() : ''
  });
};

const getPaketById = async (id) => {
  const paket = await paketRepository.findById(id);
  if (!paket) {
    throw new AppError(404, 'Paket tidak ditemukan');
  }
  return paket;
};

const createPaket = async (payload, uploadedPath = null) => {
  return paketRepository.create({
    nama: payload.nama.trim(),
    durasi_menit: Number(payload.durasi_menit),
    harga: Number(payload.harga),
    deskripsi: payload.deskripsi ? payload.deskripsi.trim() : null,
    foto: uploadedPath
  });
};

const updatePaket = async (id, payload, uploadedPath = null) => {
  const paket = await paketRepository.findById(id);
  if (!paket) {
    removeFileSafe(uploadedPath);
    throw new AppError(404, 'Paket tidak ditemukan');
  }

  const oldFoto = paket.foto;
  const updated = await paketRepository.updateById(id, {
    nama: payload.nama.trim(),
    durasi_menit: Number(payload.durasi_menit),
    harga: Number(payload.harga),
    deskripsi: payload.deskripsi ? payload.deskripsi.trim() : null,
    foto: uploadedPath || oldFoto
  });

  if (uploadedPath && oldFoto) {
    removeFileSafe(oldFoto);
  }
  return updated;
};

const deletePaket = async (id) => {
  const paket = await paketRepository.findById(id);
  if (!paket) {
    throw new AppError(404, 'Paket tidak ditemukan');
  }

  const jumlahBooking = await paketRepository.countBookingsByPaketId(paket.id);
  if (jumlahBooking > 0) {
    throw new AppError(
      409,
      'Paket tidak dapat dihapus karena masih direferensikan oleh data Booking'
    );
  }

  await paketRepository.deleteById(paket.id);
  removeFileSafe(paket.foto);
};

module.exports = {
  getAllPakets,
  getPaketById,
  createPaket,
  updatePaket,
  deletePaket
};
