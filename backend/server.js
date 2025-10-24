const express = require('express');
const mongoose = require('mongoose'); // ← ADD THIS LINE
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Import email service
const { sendBudgetAlert } = require('./services/emailService');

// MongoDB Atlas Connection
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Atlas connected successfully!');
})
.catch(err => {
  console.log('❌ MongoDB Atlas connection failed:', err.message);
  console.log('💡 Check your connection string in .env file');
  process.exit(1);
});

// MongoDB Schemas
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const expenseSchema = new mongoose.Schema({
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// MongoDB Models
const Category = mongoose.model('Category', categorySchema);
const Expense = mongoose.model('Expense', expenseSchema);

// Categories routes
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    return res.json({ ok: true, data: categories });
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ ok: false, error: 'Name required' });
    }

    const category = new Category({ name });
    await category.save();

    return res.json({ ok: true, data: category });
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

// Expenses routes
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });
    
    return res.json({ ok: true, data: expenses });
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

app.post('/api/expenses', async (req, res) => {
  try {
    const { categoryId, amount, description } = req.body;
    
    if (!categoryId || !amount || !description) {
      return res.status(400).json({ ok: false, error: 'All fields required' });
    }

    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(400).json({ ok: false, error: 'Category not found' });
    }

    const expense = new Expense({
      categoryId,
      amount: parseFloat(amount),
      description
    });

    await expense.save();
    await expense.populate('categoryId', 'name');

    // Calculate total and check budget
    const totalExpensesResult = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const totalExpenses = totalExpensesResult[0]?.total || 0;
    const BUDGET_LIMIT = 1000;

    console.log(`💰 Total expenses: $${totalExpenses}`);
    
    // Check if we exceeded budget and send email alert
    if (totalExpenses > BUDGET_LIMIT) {
      console.log(`🚨 BUDGET ALERT: Expenses exceeded $${BUDGET_LIMIT}!`);
      
      try {
        const emailResult = await sendBudgetAlert(totalExpenses, BUDGET_LIMIT);
        if (emailResult.ok) {
          console.log('✅ Email alert sent successfully!');
        } else {
          console.log('❌ Email failed:', emailResult.error);
        }
      } catch (emailError) {
        console.log('❌ Email error:', emailError.message);
      }
    }

    return res.json({ 
      ok: true, 
      data: expense,
      totalExpenses 
    });
  } catch (error) {
    console.error('Error adding expense:', error);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    return res.json({ ok: true, data: 'Expense deleted' });
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

// Delete category (only if no expenses)
app.delete('/api/categories/:id', async (req, res) => {
  try {
    const categoryId = req.params.id;
    
    // Check if category has expenses
    const expensesCount = await Expense.countDocuments({ categoryId });
    if (expensesCount > 0) {
      return res.status(400).json({ 
        ok: false, 
        error: 'Cannot delete category with existing expenses' 
      });
    }

    await Category.findByIdAndDelete(categoryId);
    return res.json({ ok: true, data: 'Category deleted' });
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

// Cleanup route - removes ALL data
app.delete('/api/cleanup', async (req, res) => {
  try {
    await Expense.deleteMany({});
    await Category.deleteMany({});
    
    console.log('🗑️ All expenses and categories deleted');
    return res.json({ 
      ok: true, 
      message: 'All data cleared successfully' 
    });
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Cleanup failed' });
  }
});

// Expenses by category
app.get('/api/expenses/by-category', async (req, res) => {
  try {
    const expensesByCategory = await Expense.aggregate([
      {
        $group: {
          _id: '$categoryId',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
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
  } catch (error) {
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

// Test email route
app.get('/api/test-email', async (req, res) => {
  try {
    console.log('🧪 Testing email service...');
    const testTotal = 1250;
    const testLimit = 1000;
    
    const emailResult = await sendBudgetAlert(testTotal, testLimit);
    
    return res.json({
      ok: true,
      message: 'Email test completed',
      emailResult: emailResult
    });
  } catch (error) {
    console.log('❌ Email test failed:', error);
    return res.status(500).json({
      ok: false,
      error: 'Email test failed: ' + error.message
    });
  }
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const categoriesCount = await Category.countDocuments();
    const expensesCount = await Expense.countDocuments();
    
    const totalExpensesResult = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalExpenses = totalExpensesResult[0]?.total || 0;

    res.json({ 
      ok: true, 
      message: 'Server is running with MongoDB',
      database: 'MongoDB Atlas',
      totalCategories: categoriesCount,
      totalExpenses: expensesCount,
      currentTotal: totalExpenses,
      budgetLimit: 1000,
      emailConfigured: !!process.env.BREVO_API_KEY
    });
  } catch (error) {
    res.json({
      ok: false,
      message: 'Server running but database error',
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Database: MongoDB Atlas`);
  console.log(`💰 Budget limit: $1000`);
  console.log(`📧 Email service: ${process.env.BREVO_API_KEY ? '✅ Configured' : '❌ Not configured'}`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
  console.log(`🧪 Email test: http://localhost:${PORT}/api/test-email`);
  console.log(`🗑️ Cleanup: http://localhost:${PORT}/api/cleanup (DELETE)`);
  
  if (!process.env.BREVO_API_KEY) {
    console.log('\n⚠️  Email not configured! Budget alerts will only show in console.');
  }
});