const prisma = require('../config/prisma');

const findAll = ({ search } = {}) => {
  const where = search
    ? {
        OR: [
          { nama: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      }
    : undefined;

  return prisma.user.findMany({
    where,
    orderBy: { created_at: 'desc' }
  });
};

const findById = (id) => prisma.user.findUnique({ where: { id: Number(id) } });

const findByEmail = (email) => prisma.user.findUnique({ where: { email } });

const create = (data) => prisma.user.create({ data });

const updateById = (id, data) =>
  prisma.user.update({
    where: { id: Number(id) },
    data
  });

const deleteById = (id) => prisma.user.delete({ where: { id: Number(id) } });

const countBookingsByUserId = (userId) =>
  prisma.booking.count({ where: { user_id: Number(userId) } });

module.exports = {
  findAll,
  findById,
  findByEmail,
  create,
  updateById,
  deleteById,
  countBookingsByUserId
};
