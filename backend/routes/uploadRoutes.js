const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const { uploadImages } = require('../controllers/uploadController');

router.post('/', protect, upload.array('images', 6), uploadImages);

module.exports = router;
