const bookingService = require('../services/booking.service');
const { sendSuccess } = require('../utils/response');

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await bookingService.getAllBookings(req.query, req.user);
    return sendSuccess(res, 200, 'Berhasil mengambil daftar booking', bookings);
  } catch (error) {
    return next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(req.params.id, req.user);
    return sendSuccess(res, 200, 'Berhasil mengambil detail booking', booking);
  } catch (error) {
    return next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.body, req.user);
    return sendSuccess(res, 201, 'Booking berhasil dibuat', booking);
  } catch (error) {
    return next(error);
  }
};

const batalkanBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.batalkanBooking(req.params.id, req.user);
    return sendSuccess(res, 200, 'Booking berhasil dibatalkan', booking);
  } catch (error) {
    return next(error);
  }
};

const updateStatusBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.updateStatusBooking(req.params.id, req.body, req.user);
    return sendSuccess(res, 200, 'Status booking berhasil diperbarui', booking);
  } catch (error) {
    return next(error);
  }
};

const deleteBooking = async (req, res, next) => {
  try {
    await bookingService.deleteBooking(req.params.id);
    return sendSuccess(res, 200, 'Booking berhasil dihapus');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllBookings,
  getBookingById,
  createBooking,
  batalkanBooking,
  updateStatusBooking,
  deleteBooking
};
