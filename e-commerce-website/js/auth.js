/* ==========================================================================
   Vanguard Market - Demo Authentication (localStorage Only)
   ========================================================================== */

function getUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function setSessionUser(user) {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
}

function clearSessionUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

function initPasswordToggles() {
  document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.textContent = isPassword ? "Hide" : "Show";
    });
  });
}

function initLoginPage() {
  const loginForm = document.getElementById("login-form");
  const activeBox = document.getElementById("active-session-box");
  if (!loginForm) return;

  const session = getSessionUser();
  if (session && activeBox) {
    activeBox.style.display = "block";
    activeBox.innerHTML = `
      <div class="alert alert-success">
        Signed in as <strong>${escapeHTML(session.name)}</strong> (${escapeHTML(session.email)}).
      </div>
      <div style="display: flex; gap: 0.65rem; flex-wrap: wrap; margin-bottom: 1rem;">
        <a href="shop.html" class="btn btn-primary btn-sm">Go to Shop</a>
        <button type="button" class="btn btn-outline btn-sm" id="logout-btn">Log Out</button>
      </div>
    `;
    document.getElementById("logout-btn")?.addEventListener("click", () => {
      clearSessionUser();
      showToast("Logged out.");
      window.location.reload();
    });
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const errEmail = document.getElementById("err-login-email");
    const errPass = document.getElementById("err-login-password");
    if (errEmail) errEmail.textContent = "";
    if (errPass) errPass.textContent = "";

    if (!email || !email.includes("@")) {
      if (errEmail) errEmail.textContent = "Enter a valid email address.";
      return;
    }
    if (!password) {
      if (errPass) errPass.textContent = "Enter your password.";
      return;
    }

    const user = getUsers().find((u) => u.email.toLowerCase() === email && u.password === password);
    if (!user) {
      if (errPass) errPass.textContent = "Invalid email or password. Try shopper@vanguard.store / Password123!";
      return;
    }

    setSessionUser({ name: user.name, email: user.email });
    showToast(`Welcome back, ${user.name}!`);
    window.location.href = "index.html";
  });
}

function initRegisterPage() {
  const regForm = document.getElementById("register-form");
  if (!regForm) return;

  regForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const password = document.getElementById("reg-password").value;
    const confirm = document.getElementById("reg-confirm").value;

    document.getElementById("err-reg-name").textContent = "";
    document.getElementById("err-reg-email").textContent = "";
    document.getElementById("err-reg-password").textContent = "";
    document.getElementById("err-reg-confirm").textContent = "";

    let valid = true;
    if (name.length < 2) {
      document.getElementById("err-reg-name").textContent = "Please enter your full name.";
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById("err-reg-email").textContent = "Please enter a valid email address.";
      valid = false;
    }
    if (password.length < 8) {
      document.getElementById("err-reg-password").textContent = "Password must be at least 8 characters.";
      valid = false;
    }
    if (password !== confirm) {
      document.getElementById("err-reg-confirm").textContent = "Passwords do not match.";
      valid = false;
    }
    if (!valid) return;

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      document.getElementById("err-reg-email").textContent = "An account with this email already exists.";
      return;
    }

    users.push({ name, email, password });
    saveUsers(users);
    setSessionUser({ name, email });
    showToast("Account created! You are now signed in.");
    window.location.href = "index.html";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initPasswordToggles();
  initLoginPage();
  initRegisterPage();
});