const express = require('express');
const router = express.Router();
const {
  getListings, getListing, createListing, updateListing, deleteListing, getMyListings, toggleSaveItem,
} = require('../controllers/listingController');
const { protect } = require('../middleware/auth');

router.get('/', getListings);
router.get('/mine', protect, getMyListings);
router.get('/:id', getListing);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);
router.post('/:id/save', protect, toggleSaveItem);

module.exports = router;
