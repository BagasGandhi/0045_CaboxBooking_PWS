const userService = require('../services/user.service');
const { sendSuccess } = require('../utils/response');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers(req.query);
    return sendSuccess(res, 200, 'Berhasil mengambil daftar pengguna', users);
  } catch (error) {
    return next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return sendSuccess(res, 200, 'Berhasil mengambil detail pengguna', user);
  } catch (error) {
    return next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    return sendSuccess(res, 201, 'Pengguna berhasil ditambahkan', user);
  } catch (error) {
    return next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    return sendSuccess(res, 200, 'Pengguna berhasil diperbarui', user);
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Pengguna berhasil dihapus');
  } catch (error) {
    return next(error);
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };
