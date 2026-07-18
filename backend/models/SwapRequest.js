const mongoose = require('mongoose');

const swapRequestSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    offeredItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    requestedItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    valueDifference: { type: Number, default: 0 },
    fairnessPercentage: { type: Number, default: 100 },
    message: { type: String, maxlength: 500 },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed'],
      default: 'Pending',
      index: true,
    },
    respondedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

swapRequestSchema.index({ requester: 1, status: 1 });
swapRequestSchema.index({ recipient: 1, status: 1 });

module.exports = mongoose.model('SwapRequest', swapRequestSchema);
