const SwapRequest = require('../models/SwapRequest');
const Listing = require('../models/Listing');
const Notification = require('../models/Notification');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { calculateFairness } = require('../utils/swapCalculator');

// @desc    Create a swap request (offer own item for another user's item)
// @route   POST /api/swap
exports.createSwapRequest = asyncHandler(async (req, res, next) => {
  const { offeredItem, requestedItem, message } = req.body;

  if (!offeredItem || !requestedItem) {
    return next(new AppError('Both offeredItem and requestedItem are required', 400));
  }

  const [offered, requested] = await Promise.all([
    Listing.findById(offeredItem),
    Listing.findById(requestedItem),
  ]);

  if (!offered || !requested) return next(new AppError('One or both listings were not found', 404));
  if (offered.owner.toString() !== req.user._id.toString()) {
    return next(new AppError('You can only offer items you own', 403));
  }
  if (requested.owner.toString() === req.user._id.toString()) {
    return next(new AppError('You cannot request your own item', 400));
  }
  if (requested.availabilityStatus !== 'Available') {
    return next(new AppError('This item is no longer available', 400));
  }

  const fairness = calculateFairness(offered, requested);

  const swap = await SwapRequest.create({
    requester: req.user._id,
    recipient: requested.owner,
    offeredItem,
    requestedItem,
    message,
    valueDifference: fairness.valueDifference,
    fairnessPercentage: fairness.fairnessPercentage,
  });

  await Notification.create({
    user: requested.owner,
    type: 'swap_request',
    title: 'New swap request',
    body: `${req.user.name} wants to swap for your item "${requested.title}"`,
    relatedId: swap._id,
  });

  res.status(201).json({ success: true, swap, fairness });
});

// @desc    List swap requests for current user (sent + received)
// @route   GET /api/swap
exports.getSwapRequests = asyncHandler(async (req, res) => {
  const { status, type } = req.query;
  const filter = {};

  if (type === 'sent') filter.requester = req.user._id;
  else if (type === 'received') filter.recipient = req.user._id;
  else filter.$or = [{ requester: req.user._id }, { recipient: req.user._id }];

  if (status) filter.status = status;

  const swaps = await SwapRequest.find(filter)
    .sort({ createdAt: -1 })
    .populate('offeredItem', 'title images estimatedSwapValue')
    .populate('requestedItem', 'title images estimatedSwapValue')
    .populate('requester', 'name profilePhoto')
    .populate('recipient', 'name profilePhoto');

  res.status(200).json({ success: true, count: swaps.length, swaps });
});

// @desc    Respond to / update a swap request (accept, reject, cancel, complete)
// @route   PUT /api/swap/:id
exports.updateSwapRequest = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const validStatuses = ['Accepted', 'Rejected', 'Cancelled', 'Completed'];
  if (!validStatuses.includes(status)) {
    return next(new AppError(`Status must be one of: ${validStatuses.join(', ')}`, 400));
  }

  const swap = await SwapRequest.findById(req.params.id);
  if (!swap) return next(new AppError('Swap request not found', 404));

  const isRecipient = swap.recipient.toString() === req.user._id.toString();
  const isRequester = swap.requester.toString() === req.user._id.toString();

  if (['Accepted', 'Rejected'].includes(status) && !isRecipient) {
    return next(new AppError('Only the recipient can accept or reject a swap request', 403));
  }
  if (status === 'Cancelled' && !isRequester) {
    return next(new AppError('Only the requester can cancel a swap request', 403));
  }
  if (status === 'Completed' && !isRecipient && !isRequester) {
    return next(new AppError('Only participants can mark a swap completed', 403));
  }

  swap.status = status;
  swap.respondedAt = new Date();
  if (status === 'Completed') swap.completedAt = new Date();
  await swap.save();

  // Update listing availability based on outcome
  if (status === 'Accepted') {
    await Listing.findByIdAndUpdate(swap.offeredItem, { availabilityStatus: 'Pending Swap' });
    await Listing.findByIdAndUpdate(swap.requestedItem, { availabilityStatus: 'Pending Swap' });
  }
  if (status === 'Completed') {
    await Listing.findByIdAndUpdate(swap.offeredItem, { availabilityStatus: 'Swapped' });
    await Listing.findByIdAndUpdate(swap.requestedItem, { availabilityStatus: 'Swapped' });
  }
  if (['Rejected', 'Cancelled'].includes(status)) {
    await Listing.findByIdAndUpdate(swap.offeredItem, { availabilityStatus: 'Available' });
    await Listing.findByIdAndUpdate(swap.requestedItem, { availabilityStatus: 'Available' });
  }

  const notifyUser = isRecipient ? swap.requester : swap.recipient;
  await Notification.create({
    user: notifyUser,
    type: `swap_${status.toLowerCase()}`,
    title: `Swap request ${status.toLowerCase()}`,
    relatedId: swap._id,
  });

  res.status(200).json({ success: true, swap });
});
