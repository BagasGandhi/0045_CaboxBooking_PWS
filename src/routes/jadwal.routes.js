const express = require('express');
const {
  getAllJadwals,
  getJadwalById,
  createJadwal,
  updateJadwal,
  deleteJadwal
} = require('../controllers/jadwal.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { idParamSchema, jadwalSchema } = require('../validators/schemas');
const { ROLE } = require('../constants/status');

const router = express.Router();

router.use(authenticate);

router.get('/', getAllJadwals);
router.get('/:id', validate(idParamSchema, 'params'), getJadwalById);

router.post('/', authorize(ROLE.ADMIN), validate(jadwalSchema), createJadwal);
router.put(
  '/:id',
  authorize(ROLE.ADMIN),
  validate(idParamSchema, 'params'),
  validate(jadwalSchema),
  updateJadwal
);
router.delete('/:id', authorize(ROLE.ADMIN), validate(idParamSchema, 'params'), deleteJadwal);

module.exports = router;
