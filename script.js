// State management
let expenses = [];
let loading = false;

// DOM Elements
const form = document.getElementById('expenseForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categorySelect = document.getElementById('category');
const expensesList = document.getElementById('expensesList');
const categoryBreakdown = document.getElementById('categoryBreakdown');
const totalAmountSpan = document.getElementById('totalAmount');
const submitBtn = document.getElementById('submitBtn');

// Event Listeners
form.addEventListener('submit', handleAddExpense);

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    fetchExpenses();
});

// Fetch all expenses from backend
async function fetchExpenses() {
    try {
        loading = true;
        const response = await fetch(`${API_BASE_URL}/expenses`);
        
        if (!response.ok) throw new Error('Failed to fetch expenses');
        
        expenses = await response.json();
        render();
    } catch (error) {
        console.error('Fetch error:', error);
        showError('Failed to load expenses');
    } finally {
        loading = false;
    }
}

// Add new expense
async function handleAddExpense(e) {
    e.preventDefault();
    
    const expenseData = {
        description: descriptionInput.value,
        amount: parseFloat(amountInput.value),
        category: categorySelect.value,
        date: new Date().toISOString(),
    };

    try {
        loading = true;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading-spinner"></span> Adding...';

        const response = await fetch(`${API_BASE_URL}/expenses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(expenseData),
        });

        if (!response.ok) throw new Error('Failed to add expense');

        const newExpense = await response.json();
        expenses.push(newExpense);
        
        form.reset();
        render();
        showSuccess('Expense added successfully!');
    } catch (error) {
        console.error('Add expense error:', error);
        showError('Failed to add expense');
    } finally {
        loading = false;
        submitBtn.disabled = false;
        submitBtn.innerHTML = '➕ Add Expense';
    }
}

// Delete expense
async function deleteExpense(id) {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    try {
        loading = true;
        const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
            method: 'DELETE',
        });

        if (!response.ok) throw new Error('Failed to delete expense');

        expenses = expenses.filter(e => e._id !== id);
        render();
        showSuccess('Expense deleted successfully!');
    } catch (error) {
        console.error('Delete error:', error);
        showError('Failed to delete expense');
    } finally {
        loading = false;
    }
}

// Render all sections
function render() {
    renderExpensesList();
    renderCategoryBreakdown();
    updateTotal();
}

// Render expenses list
function renderExpensesList() {
    if (expenses.length === 0) {
        expensesList.innerHTML = '<div class="empty-state">No expenses recorded yet</div>';
        return;
    }

    expensesList.innerHTML = expenses
        .slice()
        .reverse()
        .map(exp => `
            <div class="expense-item">
                <div class="expense-details">
                    <div class="expense-name">${escapeHtml(exp.description)}</div>
                    <div class="expense-meta">
                        <span>${exp.category}</span>
                        <span>${new Date(exp.date).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="expense-amount">$${exp.amount.toFixed(2)}</div>
                <button class="delete-btn" onclick="deleteExpense('${exp._id}')">Delete</button>
            </div>
        `)
        .join('');
}

// Render category breakdown
function renderCategoryBreakdown() {
    const breakdown = {};
    
    expenses.forEach(exp => {
        breakdown[exp.category] = (breakdown[exp.category] || 0) + exp.amount;
    });

    if (Object.keys(breakdown).length === 0) {
        categoryBreakdown.innerHTML = '<div class="empty-state">No expenses yet</div>';
        return;
    }

    categoryBreakdown.innerHTML = Object.entries(breakdown)
        .sort((a, b) => b[1] - a[1])
        .map(([category, amount]) => `
            <div class="category-item">
                <span class="category-name">${category}</span>
                <span class="category-amount">$${amount.toFixed(2)}</span>
            </div>
        `)
        .join('');
}

// Update total amount
function updateTotal() {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    totalAmountSpan.textContent = total.toFixed(2);
}

// Utility functions
function showError(message) {
    alert(`❌ Error: ${message}`);
}

function showSuccess(message) {
    console.log(`✅ Success: ${message}`);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}