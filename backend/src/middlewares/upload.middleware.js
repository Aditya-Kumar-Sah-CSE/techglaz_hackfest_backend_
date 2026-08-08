const multer = require('multer');
const ApiError = require('../utils/ApiError');

// Frames/clips are buffered in memory and streamed straight to Cloudinary
// (see services/cloudinary.service.js) — nothing needs to touch disk on
// this box, which keeps the demo stateless and container-friendly.
const storage = multer.memoryStorage();

const ALLOWED_MIME = /^(image\/(jpeg|jpg|png|webp)|video\/(mp4|webm|quicktime))$/;

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME.test(file.mimetype)) {
    return cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}`));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
});

module.exports = upload;
