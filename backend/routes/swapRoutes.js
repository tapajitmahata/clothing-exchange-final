const express = require('express');
const router = express.Router();
const { createSwapRequest, getSwapRequests, updateSwapRequest } = require('../controllers/swapController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getSwapRequests);
router.post('/', createSwapRequest);
router.put('/:id', updateSwapRequest);

module.exports = router;
