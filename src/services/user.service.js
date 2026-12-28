const bcrypt = require('bcrypt');
const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const { toUserResponse } = require('../utils/userResponse');

const getAllUsers = async ({ search } = {}) => {
  const users = await userRepository.findAll({
    search: search ? String(search).trim() : ''
  });
  return users.map(toUserResponse);
};

const getUserById = async (id) => {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }
  return toUserResponse(user);
};

const createUser = async ({ nama, email, password, role }) => {
  const emailBersih = email.trim().toLowerCase();
  const existing = await userRepository.findByEmail(emailBersih);
  if (existing) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const user = await userRepository.create({
    nama: nama.trim(),
    email: emailBersih,
    password: await bcrypt.hash(password, 10),
    role
  });

  return toUserResponse(user);
};

const updateUser = async (id, { nama, email, role }) => {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }

  const emailBersih = email.trim().toLowerCase();
  if (emailBersih !== user.email) {
    const existing = await userRepository.findByEmail(emailBersih);
    if (existing) {
      throw new AppError(409, 'Email sudah digunakan pengguna lain');
    }
  }

  const updated = await userRepository.updateById(id, {
    nama: nama.trim(),
    email: emailBersih,
    role
  });

  return toUserResponse(updated);
};

const deleteUser = async (id, currentUserId) => {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }

  if (user.id === currentUserId) {
    throw new AppError(409, 'Tidak dapat menghapus akun yang sedang digunakan login');
  }

  const jumlahBooking = await userRepository.countBookingsByUserId(user.id);
  if (jumlahBooking > 0) {
    throw new AppError(409, 'Pengguna tidak dapat dihapus karena masih memiliki data Booking');
  }

  await userRepository.deleteById(user.id);
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
