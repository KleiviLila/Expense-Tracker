
const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

// GET all categories
router.get('/', async (req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  return res.json({ ok: true, data: categories });
});

// POST create category
router.post('/', async (req, res) => {
  const { name } = req.body;
  
  if (!name) return res.status(400).json({ ok: false, error: 'Name required' });

  const category = new Category({ name });
  await category.save();

  return res.json({ ok: true, data: category });
});

module.exports = router;