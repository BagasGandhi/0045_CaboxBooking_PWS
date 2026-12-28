const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const { toUserResponse } = require('../utils/userResponse');

const getProfile = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }
  return toUserResponse(user);
};

const updateProfile = async (userId, { nama }) => {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }
  const updated = await userRepository.updateById(userId, { nama: nama.trim() });
  return toUserResponse(updated);
};

module.exports = {
  getProfile,
  updateProfile
};
