const mongoose = require('mongoose');

const errorEntrySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 160,
    },
    rawText: {
      type: String,
      required: [true, 'Error text is required'],
      trim: true,
      maxlength: 20000,
    },
    normalizedText: {
      type: String,
      required: true,
    },
    fingerprint: {
      type: String,
      required: true,
      unique: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    seenCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index powers keyword search and similar-error lookup.
errorEntrySchema.index({
  title: 'text',
  normalizedText: 'text',
  tags: 'text',
});

const ErrorEntry = mongoose.model('ErrorEntry', errorEntrySchema);

module.exports = ErrorEntry;
