const jadwalService = require('../services/jadwal.service');
const { sendSuccess } = require('../utils/response');

const getAllJadwals = async (req, res, next) => {
  try {
    const jadwals = await jadwalService.getAllJadwals(req.query, req.user);
    return sendSuccess(res, 200, 'Berhasil mengambil daftar jadwal', jadwals);
  } catch (error) {
    return next(error);
  }
};

const getJadwalById = async (req, res, next) => {
  try {
    const jadwal = await jadwalService.getJadwalById(req.params.id);
    return sendSuccess(res, 200, 'Berhasil mengambil detail jadwal', jadwal);
  } catch (error) {
    return next(error);
  }
};

const createJadwal = async (req, res, next) => {
  try {
    const jadwal = await jadwalService.createJadwal(req.body);
    return sendSuccess(res, 201, 'Jadwal berhasil ditambahkan', jadwal);
  } catch (error) {
    return next(error);
  }
};

const updateJadwal = async (req, res, next) => {
  try {
    const jadwal = await jadwalService.updateJadwal(req.params.id, req.body);
    return sendSuccess(res, 200, 'Jadwal berhasil diperbarui', jadwal);
  } catch (error) {
    return next(error);
  }
};

const deleteJadwal = async (req, res, next) => {
  try {
    await jadwalService.deleteJadwal(req.params.id);
    return sendSuccess(res, 200, 'Jadwal berhasil dihapus');
  } catch (error) {
    return next(error);
  }
};

module.exports = { getAllJadwals, getJadwalById, createJadwal, updateJadwal, deleteJadwal };
