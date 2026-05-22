/* ===== DASHBOARD.JS ===== */

// ── State ──────────────────────────────────────────────────────────────────
let pieChartInst = null;
let barChartInst = null;
let incExpChartInst = null;
let savingsChartInst = null;
let catBarChartInst = null;
let pendingDeleteId = null;
let editingId = null;

// ── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initUser();
  initNotifications();
  renderAll();
  initSidebar();
  initSearch();
  initBudgetForm();

  // Hide loader
  setTimeout(() => {
    document.getElementById('pageLoader').classList.add('hidden');
  }, 800);

  // Set today as default date in expense form
  document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
});

// ── Theme ──────────────────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('fintrack-theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('fintrack-theme', theme);
  const icon = document.getElementById('themeIcon');
  const toggle = document.getElementById('darkModeToggle');
  if (theme === 'dark') {
    icon.className = 'fas fa-moon';
    if (toggle) toggle.checked = true;
  } else {
    icon.className = 'fas fa-sun';
    if (toggle) toggle.checked = false;
  }
  // Redraw charts after theme change
  setTimeout(renderCharts, 100);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

document.getElementById('themeToggle').addEventListener('click', toggleTheme);

// ── User ───────────────────────────────────────────────────────────────────
function initUser() {
  const user = getCurrentUser();
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  document.getElementById('navAvatar').textContent    = initials;
  document.getElementById('navName').textContent      = user.name;
  document.getElementById('navEmail').textContent     = user.email;
  document.getElementById('sidebarAvatar').textContent = initials;
  document.getElementById('sidebarName').textContent  = user.name;
  document.getElementById('welcomeName').textContent  = user.name.split(' ')[0];
  document.getElementById('settingsAvatar').textContent = initials;
  document.getElementById('settingsName').textContent = user.name;
  document.getElementById('settingsEmail').textContent = user.email;
  document.getElementById('settingsNameInput').value  = user.name;
  document.getElementById('settingsEmailInput').value = user.email;
}

function saveProfile() {
  const name  = document.getElementById('settingsNameInput').value.trim();
  const email = document.getElementById('settingsEmailInput').value.trim();
  if (!name || !email) { showToast('Please fill in all fields.', 'error'); return; }
  const user = getCurrentUser();
  user.name = name; user.email = email;
  localStorage.setItem('fintrack-current-user', JSON.stringify(user));
  initUser();
  showToast('Profile updated successfully!', 'success');
}

function logout() {
  localStorage.removeItem('fintrack-current-user');
  window.location.href = 'index.html';
}

// ── Sidebar ────────────────────────────────────────────────────────────────
function initSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const toggle   = document.getElementById('sidebarToggle');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const overlay  = document.getElementById('sidebarOverlay');
  const main     = document.getElementById('mainContent');

  toggle.addEventListener('click', () => {
    if (window.innerWidth > 768) {
      sidebar.classList.toggle('collapsed');
      main.classList.toggle('expanded');
    } else {
      sidebar.classList.toggle('mobile-open');
      overlay.classList.toggle('active');
    }
  });

  mobileBtn.addEventListener('click', () => {
    sidebar.classList.add('mobile-open');
    overlay.classList.add('active');
  });

  // Nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const section = link.dataset.section;
      switchSection(section);
      if (window.innerWidth <= 768) closeSidebar();
    });
  });
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('sidebarOverlay').classList.remove('active');
}

function switchSection(name) {
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.section === name);
  });
  document.querySelectorAll('.section').forEach(s => {
    s.classList.toggle('active', s.id === `section-${name}`);
  });
  if (name === 'analytics') renderAnalyticsCharts();
  if (name === 'budgets')   renderBudgets();
  if (name === 'transactions') renderTransactions();
}

// ── Notifications ──────────────────────────────────────────────────────────
const NOTIFICATIONS = [
  { id: 1, msg: 'You\'ve spent 80% of your Food budget.', time: '2h ago', color: '#f59e0b' },
  { id: 2, msg: 'New month started – budgets reset!',     time: '1d ago', color: '#6c63ff' },
  { id: 3, msg: 'Monthly report is ready to view.',       time: '3d ago', color: '#10b981' },
];

function initNotifications() {
  renderNotifications();
  document.getElementById('notifBtn').addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('notifDropdown').classList.toggle('open');
  });
  document.addEventListener('click', () => {
    document.getElementById('notifDropdown').classList.remove('open');
  });
}

function renderNotifications() {
  const list = document.getElementById('notifList');
  const badge = document.getElementById('notifBadge');
  const stored = JSON.parse(localStorage.getItem('fintrack-notifs') || 'null') || NOTIFICATIONS;
  badge.textContent = stored.length;
  badge.style.display = stored.length ? 'flex' : 'none';
  list.innerHTML = stored.length ? stored.map(n => `
    <div class="notif-item">
      <div class="notif-dot" style="background:${n.color}"></div>
      <div><p>${n.msg}</p><small>${n.time}</small></div>
    </div>`).join('') : '<div style="padding:1rem;text-align:center;color:var(--text-muted);font-size:0.85rem">No notifications</div>';
}

function clearNotifications() {
  localStorage.setItem('fintrack-notifs', '[]');
  renderNotifications();
}

// ── Render All ─────────────────────────────────────────────────────────────
function renderAll() {
  updateStats();
  renderRecentTransactions();
  renderTransactions();
  renderCharts();
  renderBudgets();
}

// ── Stats ──────────────────────────────────────────────────────────────────
function updateStats() {
  const txs = getTransactions();
  const now = new Date();
  const thisMonth = txs.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const income   = thisMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = thisMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance  = income - expenses;
  const savings  = Math.max(0, balance);
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

  const budget = getBudget();
  const budgetRemaining = Math.max(0, budget.total - expenses);

  animateCounter('totalBalance',  balance,  true);
  animateCounter('totalIncome',   income,   true);
  animateCounter('totalExpenses', expenses, true);
  animateCounter('totalSavings',  savings,  true);
  animateCounter('monthlyBudgetStat', budget.total, true);

  document.getElementById('savingsRate').textContent = `${savingsRate}% rate`;
  document.getElementById('budgetRemaining').textContent = `$${fmt(budgetRemaining)} remaining`;
  document.getElementById('balanceChange').textContent = balance >= 0 ? `+$${fmt(balance)}` : `-$${fmt(Math.abs(balance))}`;
  document.getElementById('balanceChange').className = `stat-change ${balance >= 0 ? 'positive' : 'negative'}`;
}

function animateCounter(id, target, isCurrency) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = 0;
  const duration = 1000;
  const startTime = performance.now();

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = start + (target - start) * eased;
    el.textContent = isCurrency ? `$${fmt(current)}` : Math.round(current).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function fmt(n) {
  return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

// ── Recent Transactions ────────────────────────────────────────────────────
function renderRecentTransactions() {
  const txs = getTransactions()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const container = document.getElementById('recentTransactions');
  if (!txs.length) {
    container.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:2rem">No transactions yet. Add your first expense!</p>';
    return;
  }
  container.innerHTML = txs.map(t => txItemHTML(t)).join('');
}

function txItemHTML(t) {
  const cat = CATEGORIES[t.category] || CATEGORIES.Other;
  const sign = t.type === 'income' ? '+' : '-';
  const cls  = t.type === 'income' ? 'income' : 'expense';
  return `
    <div class="tx-item">
      <div class="tx-icon icon-${cat.cls}"><i class="fas ${cat.icon}"></i></div>
      <div class="tx-details">
        <div class="tx-desc">${escHtml(t.desc)}</div>
        <div class="tx-meta">${t.category} · ${formatDate(t.date)}</div>
      </div>
      <div class="tx-amount ${cls}">${sign}$${fmt(t.amount)}</div>
    </div>`;
}

// ── Transactions Table ─────────────────────────────────────────────────────
function renderTransactions() {
  let txs = getTransactions().sort((a, b) => new Date(b.date) - new Date(a.date));

  const search   = (document.getElementById('txSearch')?.value || '').toLowerCase();
  const category = document.getElementById('txCategory')?.value || '';
  const dateFrom = document.getElementById('txDateFrom')?.value || '';
  const dateTo   = document.getElementById('txDateTo')?.value || '';

  if (search)   txs = txs.filter(t => t.desc.toLowerCase().includes(search) || t.category.toLowerCase().includes(search));
  if (category) txs = txs.filter(t => t.category === category);
  if (dateFrom) txs = txs.filter(t => t.date >= dateFrom);
  if (dateTo)   txs = txs.filter(t => t.date <= dateTo);

  const tbody = document.getElementById('txTableBody');
  const empty = document.getElementById('txEmpty');

  if (!txs.length) {
    tbody.innerHTML = '';
    empty.classList.add('show');
    return;
  }
  empty.classList.remove('show');

  tbody.innerHTML = txs.map(t => {
    const cat = CATEGORIES[t.category] || CATEGORIES.Other;
    const sign = t.type === 'income' ? '+' : '-';
    const cls  = t.type === 'income' ? 'income' : 'expense';
    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:0.6rem">
            <div class="tx-icon icon-${cat.cls}" style="width:32px;height:32px;font-size:0.8rem;border-radius:8px">
              <i class="fas ${cat.icon}"></i>
            </div>
            <div>
              <div style="font-weight:600">${escHtml(t.desc)}</div>
              ${t.note ? `<div style="font-size:0.75rem;color:var(--text-muted)">${escHtml(t.note)}</div>` : ''}
            </div>
          </div>
        </td>
        <td><span class="cat-badge cat-${cat.cls}">${cat.emoji} ${t.category}</span></td>
        <td>${formatDate(t.date)}</td>
        <td class="tx-amount ${cls}" style="font-size:0.9rem">${sign}$${fmt(t.amount)}</td>
        <td>
          <div class="action-btns">
            <button class="btn-icon btn-edit" onclick="editExpense('${t.id}')" title="Edit"><i class="fas fa-pen"></i></button>
            <button class="btn-icon btn-delete" onclick="confirmDelete('${t.id}')" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function clearFilters() {
  document.getElementById('txSearch').value = '';
  document.getElementById('txCategory').value = '';
  document.getElementById('txDateFrom').value = '';
  document.getElementById('txDateTo').value = '';
  renderTransactions();
}

// ── Global Search ──────────────────────────────────────────────────────────
function initSearch() {
  document.getElementById('globalSearch').addEventListener('input', function () {
    const q = this.value.toLowerCase();
    if (!q) return;
    switchSection('transactions');
    document.getElementById('txSearch').value = q;
    renderTransactions();
  });
}

// ── Expense Modal ──────────────────────────────────────────────────────────
function openModal(name) {
  document.getElementById(`modal-${name}`).classList.add('open');
  if (name === 'addExpense' && !editingId) {
    document.getElementById('expenseForm').reset();
    document.getElementById('expenseId').value = '';
    document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('expenseModalTitle').textContent = 'Add Expense';
    document.getElementById('expenseSaveBtnText').textContent = 'Save Expense';
  }
}

function closeModal(name) {
  document.getElementById(`modal-${name}`).classList.remove('open');
  if (name === 'addExpense') editingId = null;
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) {
      const name = overlay.id.replace('modal-', '');
      closeModal(name);
    }
  });
});

function saveExpense(e) {
  e.preventDefault();
  const desc     = document.getElementById('expenseDesc').value.trim();
  const amount   = parseFloat(document.getElementById('expenseAmount').value);
  const type     = document.getElementById('expenseType').value;
  const category = document.getElementById('expenseCategory').value;
  const date     = document.getElementById('expenseDate').value;
  const note     = document.getElementById('expenseNote').value.trim();

  if (!desc || !amount || !date) { showToast('Please fill in all required fields.', 'error'); return; }

  const txs = getTransactions();

  if (editingId) {
    const idx = txs.findIndex(t => t.id === editingId);
    if (idx !== -1) txs[idx] = { ...txs[idx], desc, amount, type, category, date, note };
    showToast('Transaction updated!', 'success');
    editingId = null;
  } else {
    txs.push({ id: uid(), desc, amount, type, category, date, note });
    showToast('Expense added successfully!', 'success');
  }

  saveTransactions(txs);
  closeModal('addExpense');
  renderAll();
  checkBudgetAlerts();
}

function editExpense(id) {
  const txs = getTransactions();
  const t = txs.find(tx => tx.id === id);
  if (!t) return;

  editingId = id;
  document.getElementById('expenseId').value       = id;
  document.getElementById('expenseDesc').value     = t.desc;
  document.getElementById('expenseAmount').value   = t.amount;
  document.getElementById('expenseType').value     = t.type;
  document.getElementById('expenseCategory').value = t.category;
  document.getElementById('expenseDate').value     = t.date;
  document.getElementById('expenseNote').value     = t.note || '';
  document.getElementById('expenseModalTitle').textContent  = 'Edit Transaction';
  document.getElementById('expenseSaveBtnText').textContent = 'Update';
  openModal('addExpense');
}

function confirmDelete(id) {
  pendingDeleteId = id;
  openModal('deleteConfirm');
  document.getElementById('confirmDeleteBtn').onclick = () => {
    const txs = getTransactions().filter(t => t.id !== pendingDeleteId);
    saveTransactions(txs);
    closeModal('deleteConfirm');
    renderAll();
    showToast('Transaction deleted.', 'warning');
    pendingDeleteId = null;
  };
}

// ── Budget ─────────────────────────────────────────────────────────────────
function initBudgetForm() {
  const cats = ['Food', 'Shopping', 'Travel', 'Bills', 'Entertainment', 'Health'];
  const container = document.getElementById('budgetCategoriesForm');
  const budget = getBudget();
  container.innerHTML = cats.map(cat => {
    const cat_meta = CATEGORIES[cat];
    return `
      <div class="form-group">
        <label>${cat_meta.emoji} ${cat}</label>
        <div class="input-wrapper">
          <i class="fas fa-dollar-sign input-icon"></i>
          <input type="number" id="budgetCat_${cat}" placeholder="0" min="0"
            value="${budget.categories[cat] || ''}" />
        </div>
      </div>`;
  }).join('');
}

function saveBudget(e) {
  e.preventDefault();
  const total = parseFloat(document.getElementById('budgetAmount').value);
  if (!total || total <= 0) { showToast('Please enter a valid budget amount.', 'error'); return; }

  const cats = ['Food', 'Shopping', 'Travel', 'Bills', 'Entertainment', 'Health'];
  const categories = {};
  cats.forEach(cat => {
    const val = parseFloat(document.getElementById(`budgetCat_${cat}`)?.value || 0);
    if (val > 0) categories[cat] = val;
  });

  saveBudgetData({ total, categories });
  closeModal('setBudget');
  renderAll();
  showToast('Budget saved successfully!', 'success');
}

function renderBudgets() {
  const budget = getBudget();
  const txs = getTransactions();
  const now = new Date();

  const thisMonthExpenses = txs.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalSpent = thisMonthExpenses.reduce((s, t) => s + t.amount, 0);
  const remaining  = Math.max(0, budget.total - totalSpent);
  const pct        = budget.total > 0 ? Math.min(100, Math.round((totalSpent / budget.total) * 100)) : 0;

  // Days left in month
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = lastDay - now.getDate();

  document.getElementById('budgetTotal').textContent = `$${fmt(budget.total)}`;
  document.getElementById('budgetSpent').textContent = `$${fmt(totalSpent)}`;
  document.getElementById('budgetLeft').textContent  = `$${fmt(remaining)}`;
  document.getElementById('daysLeft').textContent    = daysLeft;
  document.getElementById('overallPct').textContent  = `${pct}%`;
  document.getElementById('monthlyBudgetStat').textContent = `$${fmt(budget.total)}`;

  const bar = document.getElementById('overallBar');
  bar.style.width = `${pct}%`;
  bar.className = `progress-bar-fill ${pct >= 90 ? 'danger' : pct >= 70 ? 'warning' : ''}`;

  // Category cards
  const cats = ['Food', 'Shopping', 'Travel', 'Bills', 'Entertainment', 'Health'];
  const container = document.getElementById('budgetCards');

  container.innerHTML = cats.map(cat => {
    const limit = budget.categories[cat] || 0;
    const spent = thisMonthExpenses.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0);
    const catPct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
    const over = limit > 0 && spent > limit;
    const meta = CATEGORIES[cat];

    return `
      <div class="budget-cat-card">
        <div class="budget-cat-header">
          <div class="budget-cat-name">
            <div class="tx-icon icon-${meta.cls}" style="width:32px;height:32px;font-size:0.8rem;border-radius:8px">
              <i class="fas ${meta.icon}"></i>
            </div>
            ${cat}
          </div>
          <span style="font-size:0.82rem;color:var(--text-secondary)">${catPct}%</span>
        </div>
        <div class="budget-cat-amounts">
          <span>Spent: <strong>$${fmt(spent)}</strong></span>
          <span>Limit: <strong>${limit > 0 ? '$' + fmt(limit) : 'Not set'}</strong></span>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill ${over ? 'danger' : catPct >= 70 ? 'warning' : ''}"
               style="width:${catPct}%"></div>
        </div>
        ${over ? `<div class="budget-alert"><i class="fas fa-exclamation-triangle"></i> Over budget by $${fmt(spent - limit)}</div>` : ''}
      </div>`;
  }).join('');

  // Update budget form values
  initBudgetForm();
  document.getElementById('budgetAmount').value = budget.total || '';
}

function checkBudgetAlerts() {
  const budget = getBudget();
  if (!budget.total) return;
  const txs = getTransactions();
  const now = new Date();
  const spent = txs.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).reduce((s, t) => s + t.amount, 0);

  const pct = (spent / budget.total) * 100;
  if (pct >= 90) showToast(`Warning: You've used ${Math.round(pct)}% of your monthly budget!`, 'warning');
}

// ── Charts ─────────────────────────────────────────────────────────────────
function getChartColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    text:    isDark ? '#94a3b8' : '#6b7280',
    grid:    isDark ? 'rgba(124,58,237,0.07)' : 'rgba(0,0,0,0.05)',
    tooltip: isDark ? '#0f0d28' : '#ffffff',
  };
}

const CAT_COLORS = {
  Food:          '#f87171',
  Shopping:      '#c084fc',
  Travel:        '#60a5fa',
  Bills:         '#fbbf24',
  Entertainment: '#f472b6',
  Health:        '#34d399',
  Income:        '#34d399',
  Other:         '#94a3b8',
};

function renderCharts() {
  const txs = getTransactions();
  const now = new Date();

  // ── Pie Chart (category spending this month) ──
  const thisMonth = txs.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const catTotals = {};
  thisMonth.forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amount; });
  const pieLabels = Object.keys(catTotals);
  const pieData   = Object.values(catTotals);
  const pieColors = pieLabels.map(l => CAT_COLORS[l] || '#64748b');

  const pieCtx = document.getElementById('pieChart').getContext('2d');
  if (pieChartInst) pieChartInst.destroy();
  pieChartInst = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
      labels: pieLabels,
      datasets: [{ data: pieData, backgroundColor: pieColors, borderWidth: 2, borderColor: 'transparent', hoverOffset: 8 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { color: getChartColors().text, padding: 12, font: { size: 11, family: 'Inter' }, usePointStyle: true } },
        tooltip: {
          backgroundColor: getChartColors().tooltip,
          titleColor: getChartColors().text,
          bodyColor: getChartColors().text,
          borderColor: 'rgba(108,99,255,0.3)',
          borderWidth: 1,
          callbacks: { label: ctx => ` $${fmt(ctx.parsed)}` }
        }
      },
      animation: { animateRotate: true, duration: 800 }
    }
  });

  // ── Bar Chart (monthly expenses last 6 months) ──
  const months = [];
  const monthlyExpenses = [];
  const monthlyIncome   = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleString('default', { month: 'short' }));
    const mExp = txs.filter(t => {
      const td = new Date(t.date);
      return t.type === 'expense' && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
    }).reduce((s, t) => s + t.amount, 0);
    const mInc = txs.filter(t => {
      const td = new Date(t.date);
      return t.type === 'income' && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear();
    }).reduce((s, t) => s + t.amount, 0);
    monthlyExpenses.push(mExp);
    monthlyIncome.push(mInc);
  }

  const barCtx = document.getElementById('barChart').getContext('2d');
  if (barChartInst) barChartInst.destroy();
  barChartInst = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        { label: 'Expenses', data: monthlyExpenses, backgroundColor: 'rgba(248,113,113,0.75)', borderRadius: 6, borderSkipped: false },
        { label: 'Income',   data: monthlyIncome,   backgroundColor: 'rgba(52,211,153,0.75)',  borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: getChartColors().text, font: { size: 11, family: 'Inter' }, usePointStyle: true } },
        tooltip: {
          backgroundColor: getChartColors().tooltip,
          titleColor: getChartColors().text,
          bodyColor: getChartColors().text,
          borderColor: 'rgba(108,99,255,0.3)',
          borderWidth: 1,
          callbacks: { label: ctx => ` $${fmt(ctx.parsed.y)}` }
        }
      },
      scales: {
        x: { grid: { color: getChartColors().grid }, ticks: { color: getChartColors().text, font: { family: 'Inter' } } },
        y: { grid: { color: getChartColors().grid }, ticks: { color: getChartColors().text, font: { family: 'Inter' }, callback: v => '$' + fmt(v) } }
      },
      animation: { duration: 800 }
    }
  });
}

function renderAnalyticsCharts() {
  const txs = getTransactions();
  const now = new Date();
  const colors = getChartColors();

  const months = [];
  const expenses = [], incomes = [], savings = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleString('default', { month: 'short' }));
    const mExp = txs.filter(t => { const td = new Date(t.date); return t.type === 'expense' && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear(); }).reduce((s, t) => s + t.amount, 0);
    const mInc = txs.filter(t => { const td = new Date(t.date); return t.type === 'income'  && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear(); }).reduce((s, t) => s + t.amount, 0);
    expenses.push(mExp);
    incomes.push(mInc);
    savings.push(Math.max(0, mInc - mExp));
  }

  // Income vs Expense
  const ieCtx = document.getElementById('incomeExpenseChart').getContext('2d');
  if (incExpChartInst) incExpChartInst.destroy();
  incExpChartInst = new Chart(ieCtx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        { label: 'Income',   data: incomes,  borderColor: '#34d399', backgroundColor: 'rgba(52,211,153,0.1)',  tension: 0.4, fill: true, pointBackgroundColor: '#34d399', pointRadius: 4 },
        { label: 'Expenses', data: expenses, borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.1)', tension: 0.4, fill: true, pointBackgroundColor: '#f87171', pointRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: colors.text, font: { size: 11, family: 'Inter' }, usePointStyle: true } }, tooltip: { backgroundColor: colors.tooltip, titleColor: colors.text, bodyColor: colors.text, borderColor: 'rgba(108,99,255,0.3)', borderWidth: 1, callbacks: { label: ctx => ` $${fmt(ctx.parsed.y)}` } } },
      scales: { x: { grid: { color: colors.grid }, ticks: { color: colors.text } }, y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: v => '$' + fmt(v) } } },
      animation: { duration: 800 }
    }
  });

  // Savings Trend
  const savCtx = document.getElementById('savingsChart').getContext('2d');
  if (savingsChartInst) savingsChartInst.destroy();
  savingsChartInst = new Chart(savCtx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{ label: 'Savings', data: savings, borderColor: '#a78bfa', backgroundColor: 'rgba(124,58,237,0.12)', tension: 0.4, fill: true, pointBackgroundColor: '#a78bfa', pointRadius: 4 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: colors.text, font: { size: 11, family: 'Inter' }, usePointStyle: true } }, tooltip: { backgroundColor: colors.tooltip, titleColor: colors.text, bodyColor: colors.text, borderColor: 'rgba(108,99,255,0.3)', borderWidth: 1, callbacks: { label: ctx => ` $${fmt(ctx.parsed.y)}` } } },
      scales: { x: { grid: { color: colors.grid }, ticks: { color: colors.text } }, y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: v => '$' + fmt(v) } } },
      animation: { duration: 800 }
    }
  });

  // Category Bar
  const thisMonth = txs.filter(t => { const d = new Date(t.date); return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
  const cats = ['Food', 'Shopping', 'Travel', 'Bills', 'Entertainment', 'Health', 'Other'];
  const catData = cats.map(c => thisMonth.filter(t => t.category === c).reduce((s, t) => s + t.amount, 0));

  const catCtx = document.getElementById('categoryBarChart').getContext('2d');
  if (catBarChartInst) catBarChartInst.destroy();
  catBarChartInst = new Chart(catCtx, {
    type: 'bar',
    data: {
      labels: cats,
      datasets: [{ label: 'Spending', data: catData, backgroundColor: cats.map(c => CAT_COLORS[c] + 'cc'), borderRadius: 8, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: colors.tooltip, titleColor: colors.text, bodyColor: colors.text, borderColor: 'rgba(108,99,255,0.3)', borderWidth: 1, callbacks: { label: ctx => ` $${fmt(ctx.parsed.y)}` } } },
      scales: { x: { grid: { color: colors.grid }, ticks: { color: colors.text } }, y: { grid: { color: colors.grid }, ticks: { color: colors.text, callback: v => '$' + fmt(v) } } },
      animation: { duration: 800 }
    }
  });
}

// ── Toast Notifications ────────────────────────────────────────────────────
function showToast(msg, type = 'info', title = '') {
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
  const titles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon"><i class="fas ${icons[type]}"></i></div>
    <div class="toast-content">
      <div class="toast-title">${title || titles[type]}</div>
      <div class="toast-msg">${msg}</div>
    </div>
    <button class="toast-close" onclick="removeToast(this.parentElement)"><i class="fas fa-times"></i></button>`;

  document.getElementById('toastContainer').appendChild(toast);

  setTimeout(() => removeToast(toast), 4000);
}

function removeToast(el) {
  if (!el || !el.parentElement) return;
  el.classList.add('removing');
  setTimeout(() => el.remove(), 300);
}

// ── Settings ───────────────────────────────────────────────────────────────
function clearAllData() {
  if (!confirm('This will delete ALL your transactions and budgets. Are you sure?')) return;
  localStorage.removeItem('fintrack-transactions');
  localStorage.removeItem('fintrack-budgets');
  seedDemoData();
  renderAll();
  showToast('All data has been cleared and demo data restored.', 'info');
}

// ── Helpers ────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      closeModal(m.id.replace('modal-', ''));
    });
  }
});
