const express = require('express');
const {
  getAllPembayarans,
  getPembayaranById,
  createPembayaran,
  verifikasiPembayaran,
  deletePembayaran
} = require('../controllers/pembayaran.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { uploadBuktiBayar } = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  idParamSchema,
  createPembayaranSchema,
  verifikasiPembayaranSchema
} = require('../validators/schemas');
const { ROLE } = require('../constants/status');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllPembayarans);
router.get('/:id', validate(idParamSchema, 'params'), getPembayaranById);

router.post(
  '/',
  authorize(ROLE.CUSTOMER),
  uploadBuktiBayar,
  validate(createPembayaranSchema),
  createPembayaran
);

router.put(
  '/:id',
  authorize(ROLE.ADMIN),
  validate(idParamSchema, 'params'),
  validate(verifikasiPembayaranSchema),
  verifikasiPembayaran
);
router.delete('/:id', authorize(ROLE.ADMIN), validate(idParamSchema, 'params'), deletePembayaran);

module.exports = router;
