const mongoose = require('mongoose');

const targetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  month: {
    type: Number,
    required: [true, 'Month is required'],
    min: [0, 'Month must be between 0 and 11'],
    max: [11, 'Month must be between 0 and 11']
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    validate: {
      validator: function(v) {
        return v >= 2020 && v <= 2099;
      },
      message: 'Year must be between 2020 and 2099'
    }
  },
  targetTasks: {
    type: Number,
    required: [true, 'Target tasks is required'],
    min: [1, 'Target tasks must be at least 1']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure one target per user per month/year
targetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Target', targetSchema);
