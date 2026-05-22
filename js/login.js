/* ============================================================
   LOGIN.JS  –  FinTrack Standalone Login Page
   ============================================================ */

// ── Theme ───────────────────────────────────────────────────
(function () {
  const saved = localStorage.getItem('fintrack-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
})();

document.getElementById('themeBtn').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('fintrack-theme', next);
  updateThemeIcon(next);
});

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeIcon');
  icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
}

// ── Tab Switcher ────────────────────────────────────────────
function switchTab(tab) {
  const indicator = document.getElementById('tabIndicator');
  const loginPanel  = document.getElementById('panelLogin');
  const signupPanel = document.getElementById('panelSignup');
  const tabLogin    = document.getElementById('tabLogin');
  const tabSignup   = document.getElementById('tabSignup');

  if (tab === 'login') {
    indicator.classList.remove('right');
    loginPanel.classList.add('active');
    signupPanel.classList.remove('active');
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
  } else {
    indicator.classList.add('right');
    signupPanel.classList.add('active');
    loginPanel.classList.remove('active');
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
  }
}

// ── Password Toggle ─────────────────────────────────────────
function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  const icon  = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.replace('fa-eye-slash', 'fa-eye');
  }
}

// ── Social Login ────────────────────────────────────────────
function socialLogin(provider) {
  showToast(`${provider} login coming soon!`, 'info', `${provider} OAuth`);
}

// ── Password Strength ───────────────────────────────────────
document.getElementById('signupPassword').addEventListener('input', function () {
  const val   = this.value;
  const bar   = document.getElementById('strengthBar');
  const label = document.getElementById('strengthLabel');

  let score = 0;
  if (val.length >= 8)            score++;
  if (/[A-Z]/.test(val))          score++;
  if (/[0-9]/.test(val))          score++;
  if (/[^A-Za-z0-9]/.test(val))   score++;

  const levels = [
    { pct: '0%',   color: 'transparent', text: '',        textColor: '' },
    { pct: '25%',  color: '#f87171',     text: 'Weak',    textColor: '#f87171' },
    { pct: '50%',  color: '#fbbf24',     text: 'Fair',    textColor: '#fbbf24' },
    { pct: '75%',  color: '#60a5fa',     text: 'Good',    textColor: '#60a5fa' },
    { pct: '100%', color: '#34d399',     text: 'Strong',  textColor: '#34d399' },
  ];

  const lvl = levels[score];
  bar.style.width      = lvl.pct;
  bar.style.background = lvl.color;
  label.textContent    = lvl.text;
  label.style.color    = lvl.textColor;
});

// ── Real-time field validation ──────────────────────────────
function validateField(input, errorId, validator) {
  input.addEventListener('blur', () => {
    const result = validator(input.value);
    if (result) {
      setErr(errorId, result);
      input.classList.add('invalid');
      input.classList.remove('valid');
    } else {
      clearErr(errorId);
      input.classList.remove('invalid');
      if (input.value) input.classList.add('valid');
    }
  });
  input.addEventListener('input', () => {
    if (input.classList.contains('invalid')) {
      const result = validator(input.value);
      if (!result) {
        clearErr(errorId);
        input.classList.remove('invalid');
        if (input.value) input.classList.add('valid');
      }
    }
  });
}

validateField(
  document.getElementById('loginEmail'), 'loginEmailErr',
  v => (!v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) ? 'Enter a valid email address' : ''
);
validateField(
  document.getElementById('loginPassword'), 'loginPassErr',
  v => (!v || v.length < 6) ? 'Password must be at least 6 characters' : ''
);
validateField(
  document.getElementById('signupName'), 'signupNameErr',
  v => (!v || v.trim().length < 2) ? 'Name must be at least 2 characters' : ''
);
validateField(
  document.getElementById('signupEmail'), 'signupEmailErr',
  v => (!v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) ? 'Enter a valid email address' : ''
);
validateField(
  document.getElementById('signupPassword'), 'signupPassErr',
  v => (!v || v.length < 8) ? 'Password must be at least 8 characters' : ''
);

// ── LOGIN SUBMIT ────────────────────────────────────────────
document.getElementById('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setErr('loginEmailErr', 'Enter a valid email address'); valid = false;
  } else clearErr('loginEmailErr');

  if (!pass || pass.length < 6) {
    setErr('loginPassErr', 'Password must be at least 6 characters'); valid = false;
  } else clearErr('loginPassErr');

  if (!valid) return;

  const btn = document.getElementById('loginBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
  btn.disabled = true;

  setTimeout(() => {
    const users = JSON.parse(localStorage.getItem('fintrack-users') || '[]');
    const user  = users.find(u => u.email === email);

    if (!user) {
      const newUser = { name: email.split('@')[0], email, password: pass };
      users.push(newUser);
      localStorage.setItem('fintrack-users', JSON.stringify(users));
      localStorage.setItem('fintrack-current-user', JSON.stringify(newUser));
    } else {
      localStorage.setItem('fintrack-current-user', JSON.stringify(user));
    }

    showToast('Signed in successfully! Redirecting…', 'success', 'Welcome back');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
  }, 1300);
});

// ── SIGNUP SUBMIT ───────────────────────────────────────────
document.getElementById('signupForm').addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  const name    = document.getElementById('signupName').value.trim();
  const email   = document.getElementById('signupEmail').value.trim();
  const pass    = document.getElementById('signupPassword').value;
  const confirm = document.getElementById('signupConfirm').value;
  const agreed  = document.getElementById('agreeTerms').checked;

  if (!name || name.length < 2) {
    setErr('signupNameErr', 'Name must be at least 2 characters'); valid = false;
  } else clearErr('signupNameErr');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setErr('signupEmailErr', 'Enter a valid email address'); valid = false;
  } else clearErr('signupEmailErr');

  if (!pass || pass.length < 8) {
    setErr('signupPassErr', 'Password must be at least 8 characters'); valid = false;
  } else clearErr('signupPassErr');

  if (pass !== confirm) {
    setErr('signupConfirmErr', 'Passwords do not match'); valid = false;
  } else clearErr('signupConfirmErr');

  if (!agreed) {
    showToast('Please accept the Terms of Service to continue.', 'warning', 'Terms Required');
    valid = false;
  }

  if (!valid) return;

  const btn = document.getElementById('signupBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
  btn.disabled = true;

  setTimeout(() => {
    const users  = JSON.parse(localStorage.getItem('fintrack-users') || '[]');
    const exists = users.find(u => u.email === email);

    if (exists) {
      setErr('signupEmailErr', 'An account with this email already exists.');
      btn.innerHTML = '<span>Create Account</span><i class="fas fa-arrow-right"></i>';
      btn.disabled = false;
      return;
    }

    const newUser = { name, email, password: pass };
    users.push(newUser);
    localStorage.setItem('fintrack-users', JSON.stringify(users));
    localStorage.setItem('fintrack-current-user', JSON.stringify(newUser));

    showToast('Account created! Redirecting to dashboard…', 'success', 'Welcome to FinTrack');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
  }, 1400);
});

// ── Helpers ─────────────────────────────────────────────────
function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${msg}`; }
}

function clearErr(id) {
  const el = document.getElementById(id);
  if (el) el.textContent = '';
}

// ── Toast ────────────────────────────────────────────────────
function showToast(msg, type = 'info', title = '') {
  const icons  = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
  const titles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };

  const item = document.createElement('div');
  item.className = `toast-item ${type}`;
  item.innerHTML = `
    <div class="toast-ico"><i class="fas ${icons[type]}"></i></div>
    <div class="toast-txt">
      <div class="toast-title">${title || titles[type]}</div>
      <div class="toast-msg">${msg}</div>
    </div>`;

  document.getElementById('toastBox').appendChild(item);
  setTimeout(() => {
    item.classList.add('out');
    setTimeout(() => item.remove(), 320);
  }, 3500);
}

// ── Animate preview bars on load ────────────────────────────
window.addEventListener('load', () => {
  const fills = document.querySelectorAll('.bar-fill');
  fills.forEach((el, i) => {
    const target = el.style.height;
    el.style.height = '0%';
    setTimeout(() => { el.style.height = target; }, 300 + i * 80);
  });
});
