const mongoose = require('mongoose');

const CATEGORIES = ['Food', 'Transport', 'Rent', 'Utilities', 'Health', 'Shopping', 'Entertainment', 'Other'];

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
      max: [100000000, 'Amount is too large'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: '{VALUE} is not a valid category' },
      default: 'Other',
    },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: [300, 'Note cannot exceed 300 characters'], default: '' },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1 });
expenseSchema.index({ category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
