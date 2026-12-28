const { verifyAccessToken } = require('../utils/token');
const { sendError } = require('../utils/response');

// Memastikan request membawa Access Token valid (401 jika tidak ada/expired)
const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return sendError(res, 401, 'Silakan login terlebih dahulu');
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (error) {
    return sendError(res, 401, 'Sesi berakhir, silakan login ulang');
  }
};

// RBAC di server (403 jika role tidak berhak)
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return sendError(res, 403, 'Anda tidak memiliki akses ke fitur ini');
  }
  return next();
};

module.exports = { authenticate, authorize };
