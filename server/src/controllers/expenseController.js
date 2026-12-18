const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const { CATEGORIES } = require('../models/Expense');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Only allow known fields (prevents mass-assignment of _id, createdAt, etc.)
const ALLOWED = ['title', 'amount', 'category', 'date', 'note'];
const pickFields = (body = {}) =>
  ALLOWED.reduce((acc, key) => (body[key] !== undefined ? { ...acc, [key]: body[key] } : acc), {});

const ensureValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid expense id', 400);
};

const parseDate = (value, name) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new AppError(`Invalid '${name}' date`, 400);
  return d;
};

// Builds a Mongo filter from query params: category, from, to
const buildFilter = (query) => {
  const filter = {};
  if (query.category) {
    if (!CATEGORIES.includes(query.category)) throw new AppError('Invalid category filter', 400);
    filter.category = query.category;
  }
  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = parseDate(query.from, 'from');
    if (query.to) filter.date.$lte = parseDate(query.to, 'to');
  }
  return filter;
};

exports.getExpenses = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.query);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ date: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Expense.countDocuments(filter),
  ]);

  res.json({ data: items, meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
});

exports.getExpense = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);
  const expense = await Expense.findById(req.params.id);
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ data: expense });
});

exports.createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create(pickFields(req.body));
  res.status(201).json({ data: expense });
});

exports.updateExpense = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, pickFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) throw new AppError('Expense not found', 404);
  res.json({ data: expense });
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw new AppError('Expense not found', 404);
  res.status(204).send();
});

exports.getSummary = asyncHandler(async (req, res) => {
  const match = buildFilter(req.query);

  const [byCategory, totals] = await Promise.all([
    Expense.aggregate([
      { $match: match },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    Expense.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
  ]);

  res.json({
    data: {
      total: totals[0]?.total || 0,
      count: totals[0]?.count || 0,
      byCategory: byCategory.map((c) => ({ category: c._id, total: c.total, count: c.count })),
    },
  });
});

exports.getCategories = (req, res) => res.json({ data: CATEGORIES });
