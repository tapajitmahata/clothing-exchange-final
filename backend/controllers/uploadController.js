const fs = require('fs');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { isConfigured, uploadToCloudinary } = require('../config/cloudinary');

// @desc    Upload one or more clothing images
// @route   POST /api/uploads
// @access  Protected (multipart/form-data, field name "images")
exports.uploadImages = asyncHandler(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError('No files were uploaded', 400));
  }

  const urls = [];

  for (const file of req.files) {
    if (isConfigured) {
      const url = await uploadToCloudinary(file.path);
      urls.push(url);
      fs.unlink(file.path, () => {}); // clean up local temp copy once pushed to Cloudinary
    } else {
      // Local fallback: served statically from /uploads by server.js
      urls.push(`/uploads/${file.filename}`);
    }
  }

  res.status(201).json({ success: true, urls });
});
