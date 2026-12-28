const prisma = require('../config/prisma');

const defaultInclude = {
  user: { select: { id: true, nama: true, email: true } },
  paket: true,
  jadwal: true,
  pembayarans: true
};

const findAll = (where = {}) =>
  prisma.booking.findMany({
    where,
    include: defaultInclude,
    orderBy: [{ created_at: 'desc' }, { id: 'desc' }]
  });

const findById = (id, options = {}) =>
  prisma.booking.findUnique({
    where: { id: Number(id) },
    ...(options.include ? { include: options.include } : {})
  });

const findAccessible = ({ id, userId = null, include = defaultInclude }) =>
  prisma.booking.findFirst({
    where: {
      id: Number(id),
      ...(userId ? { user_id: Number(userId) } : {})
    },
    include
  });

const findLastKodeByPrefix = (tx, prefix) =>
  (tx || prisma).booking.findFirst({
    where: { kode_booking: { startsWith: prefix } },
    orderBy: { kode_booking: 'desc' }
  });

const updateById = (id, data) =>
  prisma.booking.update({
    where: { id: Number(id) },
    data
  });

const deleteById = (id) => prisma.booking.delete({ where: { id: Number(id) } });

const runTransaction = (fn) => prisma.$transaction(fn);

module.exports = {
  defaultInclude,
  findAll,
  findById,
  findAccessible,
  findLastKodeByPrefix,
  updateById,
  deleteById,
  runTransaction
};
