const express = require('express');
const { getProfile, updateProfile } = require('../controllers/profile.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { updateProfileSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);
router.get('/', getProfile);
router.put('/', validate(updateProfileSchema), updateProfile);

module.exports = router;
