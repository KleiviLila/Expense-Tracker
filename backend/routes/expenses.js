
const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Category = require('../models/Category');
const { sendBudgetAlert } = require('../services/emailService');

// GET all expenses
router.get('/', async (req, res) => {
  const expenses = await Expense.find().populate('categoryId', 'name').sort({ createdAt: -1 });
  return res.json({ ok: true, data: expenses });
});

// POST create expense
router.post('/', async (req, res) => {
  const { categoryId, amount, description } = req.body;
  
  if (!categoryId || !amount || !description) {
    return res.status(400).json({ ok: false, error: 'All fields required' });
  }

  const expense = new Expense({ categoryId, amount, description });
  await expense.save();
  await expense.populate('categoryId', 'name');

  // Check budget (simple $1000 limit)
  const totalExpenses = await Expense.aggregate([
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  
  const total = totalExpenses[0]?.total || 0;
  if (total > 1000) {
    await sendBudgetAlert(total);
  }

  return res.json({ ok: true, data: expense });
});

// DELETE expense
router.delete('/:id', async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  return res.json({ ok: true, data: 'Deleted' });
});

// GET expenses by category
router.get('/by-category', async (req, res) => {
  const expensesByCategory = await Expense.aggregate([
    {
      $group: {
        _id: '$categoryId',
        totalAmount: { $sum: '$amount' }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    }
  ]);

  return res.json({ ok: true, data: expensesByCategory });
});

module.exports = router;