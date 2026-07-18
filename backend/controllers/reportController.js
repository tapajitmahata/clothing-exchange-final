const Report = require('../models/Report');
const Listing = require('../models/Listing');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');

// @desc    File a report/dispute
// @route   POST /api/reports
// @access  Protected
exports.createReport = asyncHandler(async (req, res, next) => {
  const { targetType, targetId, reason } = req.body;
  const validTypes = ['listing', 'user', 'swap'];

  if (!validTypes.includes(targetType) || !targetId || !reason) {
    return next(new AppError('targetType (listing|user|swap), targetId and reason are required', 400));
  }

  const report = await Report.create({
    reportedBy: req.user._id,
    targetType,
    targetId,
    reason,
  });

  if (targetType === 'listing') {
    await Listing.findByIdAndUpdate(targetId, { isReported: true });
  }

  res.status(201).json({ success: true, report });
});

// @desc    Get current user's own submitted reports
// @route   GET /api/reports/mine
// @access  Protected
exports.getMyReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, reports });
});
