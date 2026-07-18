const cloudinary = require('cloudinary').v2;

const isConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Uploads a local file path to Cloudinary and returns its secure URL.
 * Throws if Cloudinary isn't configured — callers should check isConfigured first.
 */
async function uploadToCloudinary(localFilePath) {
  const result = await cloudinary.uploader.upload(localFilePath, {
    folder: 'clothing-exchange',
    resource_type: 'image',
  });
  return result.secure_url;
}

module.exports = { cloudinary, isConfigured, uploadToCloudinary };
