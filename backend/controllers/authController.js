const crypto = require('crypto');
const validator = require('validator');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const generateToken = require('../utils/generateToken');

// @desc    Register new user
// @route   POST /api/auth/register
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone, city, state } = req.body;

  if (!name || !email || !password) {
    return next(new AppError('Name, email and password are required', 400));
  }
  if (!validator.isEmail(email)) {
    return next(new AppError('Please provide a valid email address', 400));
  }
  if (password.length < 8) {
    return next(new AppError('Password must be at least 8 characters', 400));
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('An account with this email already exists', 400));
  }

  const user = await User.create({ name, email, password, phone, city, state });
  const token = generateToken(user._id);

  res.status(201).json({ success: true, token, user: user.toSafeObject() });
});

// @desc    Login
// @route   POST /api/auth/login
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Email and password are required', 400));
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password', 401));
  }
  if (!user.isActive) {
    return next(new AppError('This account has been deactivated', 403));
  }

  const token = generateToken(user._id);
  res.status(200).json({ success: true, token, user: user.toSafeObject() });
});

// @desc    Get current user's profile
// @route   GET /api/auth/profile
exports.getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user.toSafeObject() });
});

// @desc    Update current user's profile
// @route   PUT /api/auth/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'address', 'city', 'state', 'pincode', 'bio', 'profilePhoto'];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, user: user.toSafeObject() });
});

// @desc    Delete own account
// @route   DELETE /api/auth/profile
exports.deleteAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false });
  res.status(200).json({ success: true, message: 'Account deactivated' });
});

// @desc    Forgot password - issues reset token (in production, emailed to user)
// @route   POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (!user) {
    // Do not reveal whether the account exists
    return res.status(200).json({ success: true, message: 'If that account exists, a reset link has been sent' });
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // In production this token is emailed. Returned here only for local/dev testing.
  res.status(200).json({
    success: true,
    message: 'If that account exists, a reset link has been sent',
    ...(process.env.NODE_ENV !== 'production' && { devResetToken: resetToken }),
  });
});

// @desc    Reset password using token
// @route   PUT /api/auth/reset-password/:token
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError('Reset token is invalid or has expired', 400));
  }
  if (!req.body.password || req.body.password.length < 8) {
    return next(new AppError('Password must be at least 8 characters', 400));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  const token = generateToken(user._id);
  res.status(200).json({ success: true, token, message: 'Password reset successful' });
});
