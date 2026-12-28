const paketService = require('../services/paket.service');
const { sendSuccess } = require('../utils/response');

const getAllPakets = async (req, res, next) => {
  try {
    const pakets = await paketService.getAllPakets(req.query);
    return sendSuccess(res, 200, 'Berhasil mengambil daftar paket', pakets);
  } catch (error) {
    return next(error);
  }
};

const getPaketById = async (req, res, next) => {
  try {
    const paket = await paketService.getPaketById(req.params.id);
    return sendSuccess(res, 200, 'Berhasil mengambil detail paket', paket);
  } catch (error) {
    return next(error);
  }
};

const createPaket = async (req, res, next) => {
  const uploadedPath = req.file ? `uploads/pakets/${req.file.filename}` : null;
  try {
    const paket = await paketService.createPaket(req.body, uploadedPath);
    return sendSuccess(res, 201, 'Paket berhasil ditambahkan', paket);
  } catch (error) {
    return next(error);
  }
};

const updatePaket = async (req, res, next) => {
  const uploadedPath = req.file ? `uploads/pakets/${req.file.filename}` : null;
  try {
    const paket = await paketService.updatePaket(req.params.id, req.body, uploadedPath);
    return sendSuccess(res, 200, 'Paket berhasil diperbarui', paket);
  } catch (error) {
    return next(error);
  }
};

const deletePaket = async (req, res, next) => {
  try {
    await paketService.deletePaket(req.params.id);
    return sendSuccess(res, 200, 'Paket berhasil dihapus');
  } catch (error) {
    return next(error);
  }
};

module.exports = { getAllPakets, getPaketById, createPaket, updatePaket, deletePaket };
