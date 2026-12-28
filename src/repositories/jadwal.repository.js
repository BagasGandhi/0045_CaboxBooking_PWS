const prisma = require('../config/prisma');

const findAll = (where = {}) =>
  prisma.jadwal.findMany({
    where,
    orderBy: [{ tanggal: 'asc' }, { jam_mulai: 'asc' }]
  });

const findById = (id) => prisma.jadwal.findUnique({ where: { id: Number(id) } });

const findOverlap = ({ tanggal, jam_mulai, jam_selesai, lokasi, excludeId = null }) =>
  prisma.jadwal.findFirst({
    where: {
      tanggal,
      lokasi,
      jam_mulai: { lt: jam_selesai },
      jam_selesai: { gt: jam_mulai },
      ...(excludeId ? { id: { not: Number(excludeId) } } : {})
    }
  });

const create = (data) => prisma.jadwal.create({ data });

const updateById = (id, data) =>
  prisma.jadwal.update({
    where: { id: Number(id) },
    data
  });

const deleteById = (id) => prisma.jadwal.delete({ where: { id: Number(id) } });

const countBookingsByJadwalId = (jadwalId) =>
  prisma.booking.count({ where: { jadwal_id: Number(jadwalId) } });

module.exports = {
  findAll,
  findById,
  findOverlap,
  create,
  updateById,
  deleteById,
  countBookingsByJadwalId
};
