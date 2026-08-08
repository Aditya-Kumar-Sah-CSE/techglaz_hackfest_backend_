const streamifier = require('streamifier');
const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

/**
 * Streams an in-memory buffer (from multer memoryStorage) straight to
 * Cloudinary — no temp file on disk. Used for camera frames and evidence
 * images/clips.
 */
const uploadBuffer = (buffer, { folder = 'guardianai', resourceType = 'image' } = {}) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(ApiError.badGateway('Cloudinary upload failed', error.message));
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });

module.exports = { uploadBuffer };
