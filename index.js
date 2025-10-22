(function initAuth() {
  const ready = (cb) => {
    if (document.readyState !== 'loading') cb();
    else document.addEventListener('DOMContentLoaded', cb);
  };

  ready(() => {
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (!loginTab || !signupTab || !loginForm || !signupForm) {
      console.error('Auth init failed: missing elements.');
      return;
    }

    const showLogin = () => {
      loginForm.style.display = 'block';
      signupForm.style.display = 'none';
      loginTab.classList.add('active');
      signupTab.classList.remove('active');
    };

    const showSignup = () => {
      signupForm.style.display = 'block';
      loginForm.style.display = 'none';
      signupTab.classList.add('active');
      loginTab.classList.remove('active');
    };

    loginTab.addEventListener('click', showLogin);
    signupTab.addEventListener('click', showSignup);
    showLogin();

    const safeParse = (key, fallback) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    const USERS_KEY = 'users';
    const CURRENT_KEY = 'currentUser';

    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('signupEmail')?.value.trim();
      const password = document.getElementById('signupPassword')?.value;
      const confirmPassword = document.getElementById('signupConfirmPassword')?.value;

      if (!email || !password || !confirmPassword) {
        alert('Please fill all fields.');
        return;
      }
      if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
      }

      const users = safeParse(USERS_KEY, {});
      if (users[email]) {
        alert('User already exists. Please login.');
        return;
      }

      users[email] = { password, tasks: {} };
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      alert('Signup successful! Please login.');
      signupForm.reset();
      showLogin();
    });

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail')?.value.trim();
      const password = document.getElementById('loginPassword')?.value;

      if (!email || !password) {
        alert('Please enter email and password.');
        return;
      }

      const users = safeParse(USERS_KEY, {});
      if (users[email] && users[email].password === password) {
        localStorage.setItem(CURRENT_KEY, email);
        window.location.href = 'dashboard.html';
      } else {
        alert('Invalid email or password.');
      }
    });
  });
})();