const prisma = require('../config/prisma');

const findAll = ({ search } = {}) => {
  const where = search
    ? { nama: { contains: search, mode: 'insensitive' } }
    : undefined;

  return prisma.paket.findMany({
    where,
    orderBy: { id: 'desc' }
  });
};

const findById = (id) => prisma.paket.findUnique({ where: { id: Number(id) } });

const create = (data) => prisma.paket.create({ data });

const updateById = (id, data) =>
  prisma.paket.update({
    where: { id: Number(id) },
    data
  });

const deleteById = (id) => prisma.paket.delete({ where: { id: Number(id) } });

const countBookingsByPaketId = (paketId) =>
  prisma.booking.count({ where: { paket_id: Number(paketId) } });

module.exports = {
  findAll,
  findById,
  create,
  updateById,
  deleteById,
  countBookingsByPaketId
};
