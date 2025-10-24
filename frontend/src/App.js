import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [expensesByCategory, setExpensesByCategory] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [newExpense, setNewExpense] = useState({ categoryId: '', amount: '', description: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catsRes, expsRes, byCatRes] = await Promise.all([
        axios.get(`${API_BASE}/categories`),
        axios.get(`${API_BASE}/expenses`),
        axios.get(`${API_BASE}/expenses/by-category`)
      ]);

      if (catsRes.data.ok) setCategories(catsRes.data.data);
      if (expsRes.data.ok) setExpenses(expsRes.data.data);
      if (byCatRes.data.ok) setExpensesByCategory(byCatRes.data.data);
    } catch (error) {
      console.log('Error fetching data:', error);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCategory) return;

    try {
      const res = await axios.post(`${API_BASE}/categories`, { name: newCategory });
      if (res.data.ok) {
        setNewCategory('');
        fetchData();
      }
    } catch (error) {
      console.log('Error adding category:', error);
    }
  };

  const addExpense = async (e) => {
    e.preventDefault();
    if (!newExpense.categoryId || !newExpense.amount || !newExpense.description) return;

    try {
      const res = await axios.post(`${API_BASE}/expenses`, newExpense);
      if (res.data.ok) {
        setNewExpense({ categoryId: '', amount: '', description: '' });
        fetchData();
      }
    } catch (error) {
      console.log('Error adding expense:', error);
    }
  };

  const deleteExpense = async (id) => {
    try {
      await axios.delete(`${API_BASE}/expenses/${id}`);
      fetchData();
    } catch (error) {
      console.log('Error deleting expense:', error);
    }
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="app">
      <h1>Expense Tracker</h1>
      
      <div className="budget-section">
        <h2>Total: ${totalExpenses}</h2>
        {totalExpenses > 1000 && <div className="alert">Over Budget! $1000 limit exceeded</div>}
      </div>

      <div className="sections">
        <div className="section">
          <h3>Add Category</h3>
          <form onSubmit={addCategory}>
            <input 
              value={newCategory} 
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category name"
            />
            <button>Add</button>
          </form>

          <h3>Categories</h3>
          {categories.map(cat => (
            <div key={cat._id} className="category">{cat.name}</div>
          ))}
        </div>

        <div className="section">
          <h3>Add Expense</h3>
          <form onSubmit={addExpense}>
            <select 
              value={newExpense.categoryId}
              onChange={(e) => setNewExpense({...newExpense, categoryId: e.target.value})}
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={newExpense.amount}
              onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
            />
            <input
              placeholder="Description"
              value={newExpense.description}
              onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
            />
            <button>Add Expense</button>
          </form>
        </div>

        <div className="section">
          <h3>Spending by Category</h3>
          {expensesByCategory.map(item => (
            <div key={item._id} className="category-total">
              <span>{item.category[0]?.name}:</span>
              <span>${item.totalAmount}</span>
            </div>
          ))}
        </div>

        <div className="section">
          <h3>Recent Expenses</h3>
          {expenses.map(expense => (
            <div key={expense._id} className="expense">
              <span>{expense.categoryId.name}</span>
              <span>{expense.description}</span>
              <span>${expense.amount}</span>
              <button onClick={() => deleteExpense(expense._id)}>Delete</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;