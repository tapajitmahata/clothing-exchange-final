const express = require('express');
const router = express.Router();
const {
  getDashboard, getUsers, updateUserStatus, getListings, removeListing, getReports, resolveReport,
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect, restrictTo('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/listings', getListings);
router.delete('/listings/:id', removeListing);
router.get('/reports', getReports);
router.put('/reports/:id', resolveReport);

module.exports = router;
