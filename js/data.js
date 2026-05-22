/* ===== DATA.JS – Seed data & storage helpers ===== */

const STORAGE_KEYS = {
  transactions: 'fintrack-transactions',
  budgets:      'fintrack-budgets',
  user:         'fintrack-current-user',
  theme:        'fintrack-theme',
};

// Category metadata
const CATEGORIES = {
  Food:          { icon: 'fa-utensils',       emoji: '🍔', cls: 'food' },
  Shopping:      { icon: 'fa-shopping-bag',   emoji: '🛍️', cls: 'shopping' },
  Travel:        { icon: 'fa-plane',          emoji: '✈️', cls: 'travel' },
  Bills:         { icon: 'fa-file-invoice',   emoji: '💡', cls: 'bills' },
  Entertainment: { icon: 'fa-film',           emoji: '🎬', cls: 'entertainment' },
  Health:        { icon: 'fa-heartbeat',      emoji: '🏥', cls: 'health' },
  Income:        { icon: 'fa-dollar-sign',    emoji: '💰', cls: 'income' },
  Other:         { icon: 'fa-box',            emoji: '📦', cls: 'other' },
};

// Seed demo transactions if none exist
function seedDemoData() {
  const existing = localStorage.getItem(STORAGE_KEYS.transactions);
  if (existing) return;

  const now = new Date();
  const month = now.getMonth();
  const year  = now.getFullYear();

  const demo = [
    { id: uid(), desc: 'Monthly Salary',       amount: 5500, type: 'income',  category: 'Income',        date: fmtDate(year, month, 1),  note: '' },
    { id: uid(), desc: 'Freelance Project',    amount: 1200, type: 'income',  category: 'Income',        date: fmtDate(year, month, 8),  note: '' },
    { id: uid(), desc: 'Grocery Shopping',     amount: 185,  type: 'expense', category: 'Food',          date: fmtDate(year, month, 3),  note: 'Weekly groceries' },
    { id: uid(), desc: 'Netflix Subscription', amount: 15,   type: 'expense', category: 'Entertainment', date: fmtDate(year, month, 5),  note: '' },
    { id: uid(), desc: 'Electricity Bill',     amount: 95,   type: 'expense', category: 'Bills',         date: fmtDate(year, month, 7),  note: '' },
    { id: uid(), desc: 'Amazon Shopping',      amount: 230,  type: 'expense', category: 'Shopping',      date: fmtDate(year, month, 10), note: 'New headphones' },
    { id: uid(), desc: 'Uber Ride',            amount: 28,   type: 'expense', category: 'Travel',        date: fmtDate(year, month, 12), note: '' },
    { id: uid(), desc: 'Restaurant Dinner',    amount: 72,   type: 'expense', category: 'Food',          date: fmtDate(year, month, 14), note: 'Birthday dinner' },
    { id: uid(), desc: 'Gym Membership',       amount: 45,   type: 'expense', category: 'Health',        date: fmtDate(year, month, 2),  note: '' },
    { id: uid(), desc: 'Internet Bill',        amount: 60,   type: 'expense', category: 'Bills',         date: fmtDate(year, month, 6),  note: '' },
    { id: uid(), desc: 'Coffee Shop',          amount: 22,   type: 'expense', category: 'Food',          date: fmtDate(year, month, 9),  note: '' },
    { id: uid(), desc: 'Flight Tickets',       amount: 340,  type: 'expense', category: 'Travel',        date: fmtDate(year, month, 11), note: 'Weekend trip' },
    // Previous month
    { id: uid(), desc: 'Monthly Salary',       amount: 5500, type: 'income',  category: 'Income',        date: fmtDate(year, month-1, 1),  note: '' },
    { id: uid(), desc: 'Grocery Shopping',     amount: 160,  type: 'expense', category: 'Food',          date: fmtDate(year, month-1, 4),  note: '' },
    { id: uid(), desc: 'Electricity Bill',     amount: 88,   type: 'expense', category: 'Bills',         date: fmtDate(year, month-1, 7),  note: '' },
    { id: uid(), desc: 'Shopping Spree',       amount: 310,  type: 'expense', category: 'Shopping',      date: fmtDate(year, month-1, 15), note: '' },
    { id: uid(), desc: 'Doctor Visit',         amount: 120,  type: 'expense', category: 'Health',        date: fmtDate(year, month-1, 20), note: '' },
    { id: uid(), desc: 'Freelance Work',       amount: 800,  type: 'income',  category: 'Income',        date: fmtDate(year, month-1, 22), note: '' },
  ];

  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(demo));

  // Seed default budget
  const budget = {
    total: 3000,
    categories: { Food: 400, Shopping: 300, Travel: 400, Bills: 250, Entertainment: 150, Health: 200 }
  };
  localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budget));
}

function fmtDate(y, m, d) {
  const mm = String(((m % 12) + 12) % 12 + 1).padStart(2, '0');
  const yy = m < 0 ? y - 1 : y;
  return `${yy}-${mm}-${String(d).padStart(2, '0')}`;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Storage helpers
function getTransactions() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.transactions) || '[]');
}

function saveTransactions(arr) {
  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(arr));
}

function getBudget() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.budgets) || '{"total":0,"categories":{}}');
}

function saveBudgetData(obj) {
  localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(obj));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || '{"name":"User","email":"user@example.com"}');
}

// Run seed
seedDemoData();
