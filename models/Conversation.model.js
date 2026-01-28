const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: [true, 'Prompt is required'],
      trim: true,
      maxLength: [5000, 'Prompt cannot exceed 5000 characters'],
    },
    response: {
      type: String,
      required: [true, 'Response is required'],
      trim: true,
    },
    model: {
      type: String,
      default: 'google/gemini-2.0-flash-lite-preview-02-05:free',
    },
    processingTime: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['success', 'error'],
      default: 'success',
    },
  },
  { timestamps: true },
);

// --Added index for faster queries on recent conversations--
conversationSchema.index({ createdAt: -1 });

// Virtual property to format timestamp
conversationSchema.virtual('formattedDate').get(function () {
  return this.createdAt.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
});

// Ensure virtuals are included when converting to JSON
conversationSchema.set('toJSON', { virtuals: true });
conversationSchema.set('toObject', { virtuals: true });

const Conversation = mongoose.model('Conversation', conversationSchema);

module.exports = Conversation;
