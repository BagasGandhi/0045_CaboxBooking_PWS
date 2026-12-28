const express = require('express');
const {
  getAllBookings,
  getBookingById,
  createBooking,
  batalkanBooking,
  updateStatusBooking,
  deleteBooking
} = require('../controllers/booking.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  idParamSchema,
  createBookingSchema,
  updateBookingStatusSchema
} = require('../validators/schemas');
const { ROLE } = require('../constants/status');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllBookings);
router.get('/:id', validate(idParamSchema, 'params'), getBookingById);

router.post('/', authorize(ROLE.CUSTOMER), validate(createBookingSchema), createBooking);
router.put(
  '/:id/batal',
  authorize(ROLE.CUSTOMER, ROLE.ADMIN),
  validate(idParamSchema, 'params'),
  batalkanBooking
);

router.put(
  '/:id',
  authorize(ROLE.ADMIN),
  validate(idParamSchema, 'params'),
  validate(updateBookingStatusSchema),
  updateStatusBooking
);
router.delete('/:id', authorize(ROLE.ADMIN), validate(idParamSchema, 'params'), deleteBooking);

module.exports = router;
