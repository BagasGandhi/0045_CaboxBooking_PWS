const pembayaranService = require('../services/pembayaran.service');
const { sendSuccess } = require('../utils/response');

const getAllPembayarans = async (req, res, next) => {
  try {
    const list = await pembayaranService.getAllPembayarans(req.query, req.user);
    return sendSuccess(res, 200, 'Berhasil mengambil daftar pembayaran', list);
  } catch (error) {
    return next(error);
  }
};

const getPembayaranById = async (req, res, next) => {
  try {
    const pembayaran = await pembayaranService.getPembayaranById(req.params.id, req.user);
    return sendSuccess(res, 200, 'Berhasil mengambil detail pembayaran', pembayaran);
  } catch (error) {
    return next(error);
  }
};

const createPembayaran = async (req, res, next) => {
  const uploadedPath = req.file ? `uploads/bukti/${req.file.filename}` : null;
  try {
    const pembayaran = await pembayaranService.createPembayaran(req.body, req.user, uploadedPath);
    return sendSuccess(res, 201, 'Bukti pembayaran berhasil dikirim', pembayaran);
  } catch (error) {
    return next(error);
  }
};

const verifikasiPembayaran = async (req, res, next) => {
  try {
    const pembayaran = await pembayaranService.verifikasiPembayaran(req.params.id, req.body);
    return sendSuccess(res, 200, `Pembayaran ditetapkan ${req.body.status}`, pembayaran);
  } catch (error) {
    return next(error);
  }
};

const deletePembayaran = async (req, res, next) => {
  try {
    await pembayaranService.deletePembayaran(req.params.id);
    return sendSuccess(res, 200, 'Pembayaran berhasil dihapus');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllPembayarans,
  getPembayaranById,
  createPembayaran,
  verifikasiPembayaran,
  deletePembayaran
};
