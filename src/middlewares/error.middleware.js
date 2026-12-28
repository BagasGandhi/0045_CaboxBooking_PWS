const { ZodError } = require('zod');
const AppError = require('../utils/AppError');
const { sendError } = require('../utils/response');

const notFoundHandler = (req, res) => {
  return sendError(res, 404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`);
};

const errorHandler = (err, req, res, next) => {
  // Operational error yang memang dilempar dari service/middleware
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  // Validation error dari Zod
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message
    }));
    return sendError(res, 400, details[0]?.message || 'Validasi gagal', details);
  }

  // Prisma known request errors
  if (err && typeof err.code === 'string' && err.code.startsWith('P')) {
    if (err.code === 'P2002') {
      return sendError(res, 409, 'Data dengan nilai unik tersebut sudah ada');
    }
    if (err.code === 'P2025') {
      return sendError(res, 404, 'Data tidak ditemukan');
    }
    if (err.code === 'P2003') {
      return sendError(res, 409, 'Data tidak dapat diubah atau dihapus karena masih direferensikan');
    }
  }

  // Invalid JSON payload
  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Format JSON tidak valid');
  }

  console.error('[Unhandled Error]', err);
  return sendError(res, 500, 'Terjadi kesalahan pada server');
};

module.exports = { notFoundHandler, errorHandler };
