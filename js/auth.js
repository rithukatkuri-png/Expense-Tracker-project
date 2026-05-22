/* ===== AUTH.JS ===== */

// Theme init
(function () {
  const saved = localStorage.getItem('fintrack-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();

// Show/hide pages
function showPage(id) {
  document.querySelectorAll('.auth-container').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById(id);
  target.classList.remove('hidden');
  target.style.animation = 'none';
  requestAnimationFrame(() => { target.style.animation = ''; });
}

// Toggle password visibility
function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  const icon = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.replace('fa-eye-slash', 'fa-eye');
  }
}

// Social login placeholder
function socialLogin(provider) {
  showToast(`${provider} login coming soon!`, 'info');
}

// Simple toast for auth page
function showToast(msg, type = 'info') {
  const colors = { info: '#60a5fa', success: '#34d399', error: '#f87171' };
  const icons  = { info: 'fa-info-circle', success: 'fa-check-circle', error: 'fa-times-circle' };
  const div = document.createElement('div');
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  div.style.cssText = `
    position:fixed; bottom:1.5rem; right:1.5rem; z-index:9999;
    display:flex; align-items:center; gap:0.65rem;
    padding:0.9rem 1.3rem;
    background:${isDark ? '#0f0d28' : '#ffffff'};
    border:1px solid rgba(124,58,237,0.3);
    border-radius:14px;
    box-shadow:0 16px 48px rgba(0,0,0,0.4), 0 4px 16px rgba(124,58,237,0.15);
    color:${isDark ? '#f1f5f9' : '#1e1b4b'}; font-family:'Inter',sans-serif; font-size:0.9rem; font-weight:500;
  `;
  div.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]}"></i> ${msg}`;
  document.body.appendChild(div);
  setTimeout(() => { div.style.opacity = '0'; div.style.transform = 'translateX(100%)'; div.style.transition = '0.3s'; setTimeout(() => div.remove(), 300); }, 3000);
}

// Password strength checker
const pwInput = document.getElementById('signupPassword');
if (pwInput) {
  pwInput.addEventListener('input', function () {
    const val = this.value;
    const fill = document.getElementById('strengthFill');
    const label = document.getElementById('strengthLabel');
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const levels = [
      { pct: '0%',   color: 'transparent', text: '' },
      { pct: '25%',  color: '#ef4444',     text: 'Weak' },
      { pct: '50%',  color: '#f59e0b',     text: 'Fair' },
      { pct: '75%',  color: '#3b82f6',     text: 'Good' },
      { pct: '100%', color: '#10b981',     text: 'Strong' },
    ];
    const lvl = levels[score];
    fill.style.width = lvl.pct;
    fill.style.background = lvl.color;
    label.textContent = lvl.text;
    label.style.color = lvl.color;
  });
}

// ===== LOGIN FORM =====
document.getElementById('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;

  // Validate email
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('loginEmailErr', 'Please enter a valid email address.');
    valid = false;
  } else { clearError('loginEmailErr'); }

  // Validate password
  if (!pass || pass.length < 6) {
    setError('loginPassErr', 'Password must be at least 6 characters.');
    valid = false;
  } else { clearError('loginPassErr'); }

  if (!valid) return;

  // Animate button
  const btn = this.querySelector('.btn-primary');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
  btn.disabled = true;

  setTimeout(() => {
    // Save user session
    const users = JSON.parse(localStorage.getItem('fintrack-users') || '[]');
    const user = users.find(u => u.email === email);

    if (!user) {
      // Auto-create demo account
      const newUser = { name: email.split('@')[0], email, password: pass };
      users.push(newUser);
      localStorage.setItem('fintrack-users', JSON.stringify(users));
      localStorage.setItem('fintrack-current-user', JSON.stringify(newUser));
    } else {
      localStorage.setItem('fintrack-current-user', JSON.stringify(user));
    }

    window.location.href = 'dashboard.html';
  }, 1200);
});

// ===== SIGNUP FORM =====
document.getElementById('signupForm').addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  const name    = document.getElementById('signupName').value.trim();
  const email   = document.getElementById('signupEmail').value.trim();
  const pass    = document.getElementById('signupPassword').value;
  const confirm = document.getElementById('signupConfirm').value;

  if (!name || name.length < 2) {
    setError('signupNameErr', 'Name must be at least 2 characters.'); valid = false;
  } else { clearError('signupNameErr'); }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError('signupEmailErr', 'Please enter a valid email address.'); valid = false;
  } else { clearError('signupEmailErr'); }

  if (!pass || pass.length < 8) {
    setError('signupPassErr', 'Password must be at least 8 characters.'); valid = false;
  } else { clearError('signupPassErr'); }

  if (pass !== confirm) {
    setError('signupConfirmErr', 'Passwords do not match.'); valid = false;
  } else { clearError('signupConfirmErr'); }

  if (!valid) return;

  const btn = this.querySelector('.btn-primary');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
  btn.disabled = true;

  setTimeout(() => {
    const users = JSON.parse(localStorage.getItem('fintrack-users') || '[]');
    const exists = users.find(u => u.email === email);
    if (exists) {
      setError('signupEmailErr', 'An account with this email already exists.');
      btn.innerHTML = '<span>Create Account</span><i class="fas fa-arrow-right"></i>';
      btn.disabled = false;
      return;
    }
    const newUser = { name, email, password: pass };
    users.push(newUser);
    localStorage.setItem('fintrack-users', JSON.stringify(users));
    localStorage.setItem('fintrack-current-user', JSON.stringify(newUser));
    window.location.href = 'dashboard.html';
  }, 1200);
});

function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function clearError(id) {
  const el = document.getElementById(id);
  if (el) el.textContent = '';
}
