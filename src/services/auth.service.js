const bcrypt = require('bcrypt');
const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const { ROLE } = require('../constants/status');
const { toUserResponse } = require('../utils/userResponse');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken
} = require('../utils/token');

const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await userRepository.updateById(user.id, { refresh_token: hashToken(refreshToken) });
  return { access_token: accessToken, refresh_token: refreshToken };
};

const register = async ({ nama, email, password }) => {
  const emailBersih = email.trim().toLowerCase();
  const existing = await userRepository.findByEmail(emailBersih);
  if (existing) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await userRepository.create({
    nama: nama.trim(),
    email: emailBersih,
    password: hashedPassword,
    role: ROLE.CUSTOMER
  });

  return toUserResponse(user);
};

const login = async ({ email, password }) => {
  const emailBersih = email.trim().toLowerCase();
  const user = await userRepository.findByEmail(emailBersih);
  const isValid = user && (await bcrypt.compare(password, user.password));
  if (!isValid) {
    throw new AppError(401, 'Email atau kata sandi salah');
  }

  const tokens = await issueTokens(user);
  return { ...tokens, user: toUserResponse(user) };
};

const refresh = async (refreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new AppError(401, 'Sesi berakhir, silakan login ulang');
  }

  const user = await userRepository.findById(payload.id);
  if (!user || user.refresh_token !== hashToken(refreshToken)) {
    throw new AppError(401, 'Sesi berakhir, silakan login ulang');
  }

  return issueTokens(user);
};

const logout = async (userId) => {
  await userRepository.updateById(userId, { refresh_token: null });
};

module.exports = {
  register,
  login,
  refresh,
  logout
};
