const Message = require('../models/Message');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');

const buildConversationId = (idA, idB) => [idA.toString(), idB.toString()].sort().join('_');

// @desc    Get message history with another user
// @route   GET /api/messages?with=<userId>
exports.getMessages = asyncHandler(async (req, res, next) => {
  const otherUserId = req.query.with;
  if (!otherUserId) return next(new AppError('Query param "with" (other user id) is required', 400));

  const conversationId = buildConversationId(req.user._id, otherUserId);
  const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });

  await Message.updateMany(
    { conversationId, recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  res.status(200).json({ success: true, count: messages.length, messages });
});

// @desc    Send a message (REST fallback if socket not connected)
// @route   POST /api/messages
exports.sendMessage = asyncHandler(async (req, res, next) => {
  const { recipient, text, image, swapRequest } = req.body;
  if (!recipient || (!text && !image)) {
    return next(new AppError('Recipient and message text or image are required', 400));
  }

  const conversationId = buildConversationId(req.user._id, recipient);

  const message = await Message.create({
    conversationId,
    sender: req.user._id,
    recipient,
    text,
    image,
    swapRequest,
  });

  res.status(201).json({ success: true, message });
});
