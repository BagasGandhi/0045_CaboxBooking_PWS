const prisma = require('../config/prisma');

const defaultInclude = {
  booking: {
    include: {
      paket: true,
      jadwal: true,
      user: { select: { id: true, nama: true, email: true } }
    }
  }
};

const findAll = (where = {}) =>
  prisma.pembayaran.findMany({
    where,
    include: defaultInclude,
    orderBy: [{ created_at: 'desc' }, { id: 'desc' }]
  });

const findById = (id) =>
  prisma.pembayaran.findUnique({
    where: { id: Number(id) }
  });

const findAccessible = ({ id, userId = null }) =>
  prisma.pembayaran.findFirst({
    where: {
      id: Number(id),
      ...(userId ? { booking: { user_id: Number(userId) } } : {})
    },
    include: defaultInclude
  });

const countByBookingAndStatus = (bookingId, status) =>
  prisma.pembayaran.count({
    where: { booking_id: Number(bookingId), status }
  });

const create = (data) => prisma.pembayaran.create({ data });

const deleteById = (id) => prisma.pembayaran.delete({ where: { id: Number(id) } });

const runTransaction = (fn) => prisma.$transaction(fn);

module.exports = {
  defaultInclude,
  findAll,
  findById,
  findAccessible,
  countByBookingAndStatus,
  create,
  deleteById,
  runTransaction
};
