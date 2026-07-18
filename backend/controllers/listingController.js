const Listing = require('../models/Listing');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const { calculateSwapScore } = require('../utils/swapCalculator');

// @desc    Browse/search/filter/sort listings
// @route   GET /api/listings
exports.getListings = asyncHandler(async (req, res) => {
  const {
    search, brand, category, size, condition, gender, city, state,
    sort, page = 1, limit = 20,
    lat, lng, radiusKm,
  } = req.query;

  const filter = { availabilityStatus: 'Available', isRemovedByAdmin: false };
  if (brand) filter.brand = new RegExp(brand, 'i');
  if (category) filter.category = category;
  if (size) filter.size = size;
  if (condition) filter.condition = condition;
  if (gender) filter.gender = gender;
  if (city) filter.city = new RegExp(`^${city}$`, 'i');
  if (state) filter.state = new RegExp(`^${state}$`, 'i');
  if (search) filter.$text = { $search: search };

  // Plain (non-geo) filter used for the total count, since $near cannot be used inside countDocuments
  const countFilter = { ...filter };

  // Location-based radius matching: if lat/lng are provided, restrict to
  // listings within radiusKm (defaults to 25km) using the 2dsphere index.
  const usingGeoSort = Boolean(lat && lng);
  if (usingGeoSort) {
    const radiusMeters = (Number(radiusKm) || 25) * 1000;
    filter.location = {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: radiusMeters,
      },
    };
  }

  let sortOption = { createdAt: -1 }; // Newest first (default)
  if (sort === 'value') sortOption = { estimatedSwapValue: -1 };
  if (sort === 'brand') sortOption = { brand: 1 };
  if (sort === 'oldest') sortOption = { createdAt: 1 };

  const skip = (Number(page) - 1) * Number(limit);

  let query = Listing.find(filter);
  if (!usingGeoSort) query = query.sort(sortOption); // $near already sorts by distance ascending
  query = query.skip(skip).limit(Number(limit)).populate('owner', 'name city state profilePhoto');

  const [listings, total] = await Promise.all([
    query,
    Listing.countDocuments(countFilter),
  ]);

  res.status(200).json({
    success: true,
    count: listings.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    listings,
  });
});

// @desc    Get single listing (+ similar listings)
// @route   GET /api/listings/:id
exports.getListing = asyncHandler(async (req, res, next) => {
  const listing = await Listing.findById(req.params.id).populate('owner', 'name city state profilePhoto bio');
  if (!listing || listing.isRemovedByAdmin) {
    return next(new AppError('Listing not found', 404));
  }

  listing.views += 1;
  await listing.save();

  const similar = await Listing.find({
    _id: { $ne: listing._id },
    category: listing.category,
    availabilityStatus: 'Available',
    isRemovedByAdmin: false,
  })
    .limit(4)
    .select('title images estimatedSwapValue brand size condition');

  res.status(200).json({ success: true, listing, similarListings: similar });
});

// @desc    Create listing
// @route   POST /api/listings
exports.createListing = asyncHandler(async (req, res, next) => {
  const body = req.body;
  const requiredFields = ['title', 'clothingType', 'category', 'size', 'condition'];
  for (const field of requiredFields) {
    if (!body[field]) return next(new AppError(`Field "${field}" is required`, 400));
  }

  const estimatedSwapValue = calculateSwapScore({
    clothingType: body.clothingType,
    condition: body.condition,
    brand: body.brand,
    ageInMonths: body.ageInMonths || 0,
    views: 0,
  });

  const listing = await Listing.create({
    ...body,
    owner: req.user._id,
    city: body.city || req.user.city,
    state: body.state || req.user.state,
    estimatedSwapValue,
    ...(body.lat && body.lng
      ? { location: { type: 'Point', coordinates: [Number(body.lng), Number(body.lat)] } }
      : {}),
  });

  res.status(201).json({ success: true, listing });
});

// @desc    Update own listing
// @route   PUT /api/listings/:id
exports.updateListing = asyncHandler(async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return next(new AppError('Listing not found', 404));
  if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You can only edit your own listings', 403));
  }

  const allowedFields = [
    'title', 'clothingType', 'category', 'brand', 'gender', 'size', 'color',
    'material', 'condition', 'description', 'images', 'availabilityStatus', 'city', 'state',
  ];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });

  listing.estimatedSwapValue = calculateSwapScore(listing);
  await listing.save();

  res.status(200).json({ success: true, listing });
});

// @desc    Delete own listing
// @route   DELETE /api/listings/:id
exports.deleteListing = asyncHandler(async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return next(new AppError('Listing not found', 404));
  if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You can only delete your own listings', 403));
  }

  await listing.deleteOne();
  res.status(200).json({ success: true, message: 'Listing deleted' });
});

// @desc    Get listings owned by current user
// @route   GET /api/listings/mine
exports.getMyListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: listings.length, listings });
});

// @desc    Toggle save/unsave item for current user
// @route   POST /api/listings/:id/save
exports.toggleSaveItem = asyncHandler(async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return next(new AppError('Listing not found', 404));

  const user = req.user;
  const alreadySaved = user.savedItems.some((id) => id.toString() === listing._id.toString());

  if (alreadySaved) {
    user.savedItems = user.savedItems.filter((id) => id.toString() !== listing._id.toString());
  } else {
    user.savedItems.push(listing._id);
  }
  await user.save();

  res.status(200).json({ success: true, saved: !alreadySaved });
});
