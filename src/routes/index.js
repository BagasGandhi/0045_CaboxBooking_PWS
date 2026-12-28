const express = require('express');
const authRoutes = require('./auth.routes');
const profileRoutes = require('./profile.routes');
const userRoutes = require('./user.routes');
const paketRoutes = require('./paket.routes');
const jadwalRoutes = require('./jadwal.routes');
const bookingRoutes = require('./booking.routes');
const pembayaranRoutes = require('./pembayaran.routes');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

router.get('/', (req, res) => {
  return sendSuccess(res, 200, 'Cabox Booking API (PWS UCP 2)', {
    version: '1.0.0',
    docs: '/health'
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/users', userRoutes);
router.use('/pakets', paketRoutes);
router.use('/jadwals', jadwalRoutes);
router.use('/bookings', bookingRoutes);
router.use('/pembayarans', pembayaranRoutes);

module.exports = router;
