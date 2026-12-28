const express = require('express');
const {
  getAllPakets,
  getPaketById,
  createPaket,
  updatePaket,
  deletePaket
} = require('../controllers/paket.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { uploadPaketFoto } = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');
const { idParamSchema, paketSchema } = require('../validators/schemas');
const { ROLE } = require('../constants/status');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllPakets);
router.get('/:id', validate(idParamSchema, 'params'), getPaketById);

router.post('/', authorize(ROLE.ADMIN), uploadPaketFoto, validate(paketSchema), createPaket);
router.put(
  '/:id',
  authorize(ROLE.ADMIN),
  validate(idParamSchema, 'params'),
  uploadPaketFoto,
  validate(paketSchema),
  updatePaket
);
router.delete('/:id', authorize(ROLE.ADMIN), validate(idParamSchema, 'params'), deletePaket);

module.exports = router;
