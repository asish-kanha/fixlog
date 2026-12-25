const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    worked: {
      type: Boolean,
      required: true,
    },
  },
  { _id: false }
);

const solutionSchema = new mongoose.Schema(
  {
    errorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ErrorEntry',
      required: true,
      index: true,
    },
    cause: {
      type: String,
      required: [true, 'Cause is required'],
      trim: true,
      maxlength: 2000,
    },
    steps: {
      type: String,
      required: [true, 'Fix steps are required'],
      trim: true,
      maxlength: 5000,
    },
    votes: {
      type: [voteSchema],
      default: [],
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

const Solution = mongoose.model('Solution', solutionSchema);

module.exports = Solution;
