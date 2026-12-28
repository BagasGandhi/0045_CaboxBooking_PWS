const express = require('express');
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { idParamSchema, createUserSchema, updateUserSchema } = require('../validators/schemas');
const { ROLE } = require('../constants/status');

const router = express.Router();

router.use(authenticate, authorize(ROLE.ADMIN));

router.get('/', getAllUsers);
router.get('/:id', validate(idParamSchema, 'params'), getUserById);
router.post('/', validate(createUserSchema), createUser);
router.put('/:id', validate(idParamSchema, 'params'), validate(updateUserSchema), updateUser);
router.delete('/:id', validate(idParamSchema, 'params'), deleteUser);

module.exports = router;
