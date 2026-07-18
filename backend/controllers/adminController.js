const User = require('../models/User');
const Listing = require('../models/Listing');
const SwapRequest = require('../models/SwapRequest');
const Report = require('../models/Report');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');

// @desc    Admin dashboard summary cards
// @route   GET /api/admin/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalListings, activeListings, pendingRequests, completedSwaps] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Listing.countDocuments(),
    Listing.countDocuments({ availabilityStatus: 'Available' }),
    SwapRequest.countDocuments({ status: 'Pending' }),
    SwapRequest.countDocuments({ status: 'Completed' }),
  ]);

  res.status(200).json({
    success: true,
    cards: { totalUsers, totalListings, activeListings, pendingRequests, completedSwaps },
  });
});

// @desc    List all users
// @route   GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, count: users.length, total, users });
});

// @desc    Activate/deactivate a user
// @route   PUT /api/admin/users/:id/status
exports.updateUserStatus = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found', 404));

  user.isActive = req.body.isActive;
  await user.save();

  res.status(200).json({ success: true, user: user.toSafeObject() });
});

// @desc    List all listings (admin view, includes removed ones)
// @route   GET /api/admin/listings
exports.getListings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [listings, total] = await Promise.all([
    Listing.find().populate('owner', 'name email').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Listing.countDocuments(),
  ]);

  res.status(200).json({ success: true, count: listings.length, total, listings });
});

// @desc    Remove inappropriate listing
// @route   DELETE /api/admin/listings/:id
exports.removeListing = asyncHandler(async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return next(new AppError('Listing not found', 404));

  listing.isRemovedByAdmin = true;
  listing.availabilityStatus = 'Unavailable';
  await listing.save();

  res.status(200).json({ success: true, message: 'Listing removed' });
});

// @desc    List reports/disputes
// @route   GET /api/admin/reports
exports.getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find().populate('reportedBy', 'name email').sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: reports.length, reports });
});

// @desc    Resolve a report/dispute
// @route   PUT /api/admin/reports/:id
exports.resolveReport = asyncHandler(async (req, res, next) => {
  const report = await Report.findById(req.params.id);
  if (!report) return next(new AppError('Report not found', 404));

  report.status = req.body.status || 'Resolved';
  report.resolutionNotes = req.body.resolutionNotes;
  report.resolvedBy = req.user._id;
  report.resolvedAt = new Date();
  await report.save();

  res.status(200).json({ success: true, report });
});

// @desc    Platform analytics
// @route   GET /api/analytics
exports.getAnalytics = asyncHandler(async (req, res) => {
  const [popularCategories, activeCities, topBrands, monthlySwaps] = await Promise.all([
    Listing.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Listing.aggregate([
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Listing.aggregate([
      { $group: { _id: '$brand', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    SwapRequest.aggregate([
      { $match: { status: 'Completed' } },
      {
        $group: {
          _id: { year: { $year: '$completedAt' }, month: { $month: '$completedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  res.status(200).json({ success: true, popularCategories, activeCities, topBrands, monthlySwaps });
});
