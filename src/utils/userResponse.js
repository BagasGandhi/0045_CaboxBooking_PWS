const { DISPLAY_STATUS_BOOKING, DISPLAY_STATUS_PEMBAYARAN } = require('../constants/status');

const toUserResponse = (user) => ({
  id: user.id,
  nama: user.nama,
  email: user.email,
  role: user.role,
  created_at: user.created_at
});

const toPembayaranResponse = (pembayaran) => {
  if (!pembayaran) return pembayaran;
  const result = {
    ...pembayaran,
    status: DISPLAY_STATUS_PEMBAYARAN[pembayaran.status] || pembayaran.status
  };
  if (result.booking) {
    result.booking = toBookingResponse(result.booking);
  }
  return result;
};

const toBookingResponse = (booking) => {
  if (!booking) return booking;
  const result = {
    ...booking,
    status: DISPLAY_STATUS_BOOKING[booking.status] || booking.status
  };
  if (result.user) {
    result.user = {
      id: result.user.id,
      nama: result.user.nama,
      email: result.user.email
    };
  }
  if (Array.isArray(result.pembayarans)) {
    result.pembayarans = result.pembayarans.map(toPembayaranResponse);
  }
  return result;
};

module.exports = {
  toUserResponse,
  toBookingResponse,
  toPembayaranResponse
};
