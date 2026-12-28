const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpires
  });

const signRefreshToken = (user) =>
  jwt.sign({ id: user.id }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpires
  });

const verifyAccessToken = (token) => jwt.verify(token, env.jwtAccessSecret);
const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret);

// Refresh token disimpan dalam bentuk hash SHA-256 (64 hex chars)
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken
};
