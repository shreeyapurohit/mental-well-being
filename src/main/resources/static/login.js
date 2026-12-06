(() => {
  "use strict";

  const THEME_KEY = "mindtrack-theme";
  const REMEMBER_KEY = "mindtrack-remembered-email";
  const SESSION_KEY = "mindtrack-demo-session";
  const SESSION_EMAIL_KEY = "mindtrack-demo-email";

  if (sessionStorage.getItem(SESSION_KEY) === "active") {
    window.location.replace("journal.html");
    return;
  }

  const form = document.getElementById("loginForm");
  const nameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirmPassword");
  const rememberInput = document.getElementById("rememberMe");
  const submitButton = document.getElementById("submitButton");
  const passwordToggle = document.getElementById("passwordToggle");
  const navLogin = document.getElementById("navLogin");
  const navJoin = document.getElementById("navJoin");
  const modeSwitch = document.getElementById("modeSwitch");
  const forgotButton = document.getElementById("forgotPassword");
  const resetDialog = document.getElementById("resetDialog");
  const resetForm = document.getElementById("resetForm");
  const resetEmail = document.getElementById("resetEmail");
  const closeReset = document.getElementById("closeReset");
  const toastRegion = document.getElementById("toastRegion");
  let authMode = "login";

  function setAuthMode(mode) {
    authMode = mode;
    const signingUp = mode === "signup";
    document.getElementById("nameField").hidden = !signingUp;
    document.getElementById("confirmPasswordField").hidden = !signingUp;
    document.getElementById("formOptions").hidden = signingUp;
    document.getElementById("login-heading").textContent = signingUp
      ? "Create your account"
      : "Log in to continue";
    document.querySelector(".form-header .eyebrow").textContent = signingUp
      ? "A gentler daily check-in"
      : "Welcome back";
    document.getElementById("formDescription").textContent = signingUp
      ? "Join MindTrack and start making space for how you feel."
      : "Take a moment to reconnect with yourself.";
    document.querySelector(".button-label").textContent = signingUp ? "Join MindTrack" : "Sign in";
    document.getElementById("socialDivider").textContent = signingUp
      ? "Or sign up with"
      : "Or continue with";
    document.getElementById("signupCopy").innerHTML = signingUp
      ? 'Already have an account? <button class="text-button" id="modeSwitch" type="button">Log in</button>'
      : 'New to MindTrack? <button class="text-button" id="modeSwitch" type="button">Join now</button>';
    navLogin.classList.toggle("is-current", !signingUp);
    navJoin.classList.toggle("is-current", signingUp);
    passwordInput.autocomplete = signingUp ? "new-password" : "current-password";
    document.getElementById("modeSwitch").addEventListener("click", () => {
      setAuthMode(signingUp ? "login" : "signup");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function setFieldError(fieldId, input, errorId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
  }

  function validateEmail(showError = true) {
    const value = emailInput.value.trim();
    let message = "";
    if (!value) message = "Please enter your email address.";
    else if (!isValidEmail(value)) message = "Enter a valid email address.";
    if (showError) setFieldError("emailField", emailInput, "emailError", message);
    return !message;
  }

  function validatePassword(showError = true) {
    let message = "";
    if (!passwordInput.value) message = "Please enter your password.";
    else if (passwordInput.value.length < 6) message = "Password must be at least 6 characters.";
    if (showError) setFieldError("passwordField", passwordInput, "passwordError", message);
    return !message;
  }

  function validateSignupFields() {
    const nameError = nameInput.value.trim().length < 2
      ? "Please enter your name."
      : "";
    setFieldError("nameField", nameInput, "nameError", nameError);

    const confirmationError = !confirmPasswordInput.value
      ? "Please confirm your password."
      : confirmPasswordInput.value !== passwordInput.value
        ? "Passwords do not match."
        : "";
    setFieldError(
      "confirmPasswordField",
      confirmPasswordInput,
      "confirmPasswordError",
      confirmationError
    );
    return !nameError && !confirmationError;
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("p");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastRegion.append(toast);
    window.setTimeout(() => toast.remove(), 3800);
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    document.getElementById("themeIcon").textContent = isDark ? "🌙" : "☀️";
    document.getElementById("themeToggle").setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    document.querySelector(".theme-toggle-label").textContent = isDark ? "Dark" : "Light";
  }

  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") validateEmail();
  });

  passwordInput.addEventListener("input", () => {
    if (passwordInput.getAttribute("aria-invalid") === "true") validatePassword();
    if (authMode === "signup" && confirmPasswordInput.value) {
      validateSignupFields();
    }
  });

  confirmPasswordInput.addEventListener("input", () => {
    if (authMode === "signup" && confirmPasswordInput.getAttribute("aria-invalid") === "true") {
      validateSignupFields();
    }
  });

  passwordInput.addEventListener("blur", () => validatePassword());
  emailInput.addEventListener("blur", () => validateEmail());

  passwordToggle.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    passwordToggle.setAttribute("aria-pressed", String(!showing));
    passwordToggle.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailValid = validateEmail();
    const passwordValid = validatePassword();
    const signupValid = authMode === "signup" ? validateSignupFields() : true;
    if (!emailValid || !passwordValid || !signupValid) {
      const invalidInput = !emailValid
        ? emailInput
        : !passwordValid
          ? passwordInput
          : nameInput.getAttribute("aria-invalid") === "true"
            ? nameInput
            : confirmPasswordInput;
      invalidInput.focus();
      showToast("Please review the highlighted fields.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    submitButton.querySelector(".button-label").textContent =
      authMode === "signup" ? "Creating account..." : "Signing in...";

    if (rememberInput.checked) {
      localStorage.setItem(REMEMBER_KEY, emailInput.value.trim());
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
    sessionStorage.setItem(SESSION_KEY, "active");
    sessionStorage.setItem(SESSION_EMAIL_KEY, emailInput.value.trim());

    window.setTimeout(() => {
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.querySelector(".button-label").textContent =
        authMode === "signup" ? "Join MindTrack" : "Sign in";
      showToast(authMode === "signup" ? "Welcome to MindTrack!" : "Welcome back. Opening your journal...");
      window.setTimeout(() => {
        window.location.href = "journal.html";
      }, 700);
    }, 900);
  });

  forgotButton.addEventListener("click", () => {
    resetEmail.value = emailInput.value.trim();
    setFieldError("resetEmailField", resetEmail, "resetEmailError", "");
    if (typeof resetDialog.showModal === "function") {
      resetDialog.showModal();
      window.setTimeout(() => resetEmail.focus(), 50);
    }
  });

  closeReset.addEventListener("click", () => resetDialog.close());

  resetDialog.addEventListener("click", (event) => {
    if (event.target === resetDialog) resetDialog.close();
  });

  resetEmail.addEventListener("input", () => {
    if (resetEmail.getAttribute("aria-invalid") === "true") {
      setFieldError(
        "resetEmailField",
        resetEmail,
        "resetEmailError",
        isValidEmail(resetEmail.value) ? "" : "Enter a valid email address."
      );
    }
  });

  resetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isValidEmail(resetEmail.value)) {
      setFieldError(
        "resetEmailField",
        resetEmail,
        "resetEmailError",
        resetEmail.value.trim()
          ? "Enter a valid email address."
          : "Please enter your email address."
      );
      resetEmail.focus();
      return;
    }
    resetDialog.close();
    showToast("Password reset link requested.");
  });

  document.querySelectorAll(".social-button").forEach((button) => {
    button.addEventListener("click", () => {
      showToast(`${button.dataset.provider} sign-in would continue through OAuth.`);
    });
  });

  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  navLogin.addEventListener("click", () => setAuthMode("login"));
  navJoin.addEventListener("click", () => setAuthMode("signup"));

  const savedEmail = localStorage.getItem(REMEMBER_KEY);
  if (savedEmail) {
    emailInput.value = savedEmail;
    rememberInput.checked = true;
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));
})();
