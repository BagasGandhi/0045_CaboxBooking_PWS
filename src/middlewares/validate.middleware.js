const { removeFileSafe } = require('./upload.middleware');

const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    // Jika validasi gagal setelah file diunggah Multer, bersihkan file agar tidak menumpuk
    if (req.file && req.file.path) {
      removeFileSafe(req.file.path);
    }
    return next(result.error);
  }
  req[source] = result.data;
  return next();
};

module.exports = validate;
