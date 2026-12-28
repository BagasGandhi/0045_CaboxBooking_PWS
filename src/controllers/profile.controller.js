const profileService = require('../services/profile.service');
const { sendSuccess } = require('../utils/response');

const getProfile = async (req, res, next) => {
  try {
    const user = await profileService.getProfile(req.user.id);
    return sendSuccess(res, 200, 'Berhasil mengambil profil', user);
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await profileService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, 200, 'Profil berhasil diperbarui', user);
  } catch (error) {
    return next(error);
  }
};

module.exports = { getProfile, updateProfile };
