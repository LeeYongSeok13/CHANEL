const loginButton = document.querySelector(".login_btn");
const authPanel = document.querySelector("#auth_panel");
const authCloseButton = document.querySelector(".auth_close");
const loginEmail = document.querySelector("#login_email");
const loginForm = document.querySelector("#login_form");
const signupForm = document.querySelector("#signup_form");
const loginView = document.querySelector(".auth_login");
const demoLoginButton = document.querySelector(".auth_demo_btn");
const signupview = document.querySelector(".auth_signup");
const signupButton = document.querySelector(".auth_signup_btn");
const backToLoginButton = document.querySelector(".auth_login_btn");
const signupName = document.querySelector("#signup_name");
const signupPassword = document.querySelector("#signup_password");
const signupPasswordConfirm = document.querySelector("#signup_password_confirm");
const accountView = document.querySelector(".auth_account");
const logoutButton = document.querySelector(".auth_logout_btn");

function validateSignupPassword() {
    const password = signupPassword.value;
    const passwordConfirm = signupPasswordConfirm.value;

    if(passwordConfirm !== "" && password !== passwordConfirm) {
        signupPasswordConfirm.setCustomValidity("비밀번호가 일치하지 않습니다.");
    } else {
        signupPasswordConfirm.setCustomValidity("");
    }
}

function setAuthView(view) {
    const isSignup = view === "signup";
    const isAccount = view === "account";

    loginView.hidden = isSignup || isAccount;
    signupview.hidden = !isSignup;
    accountView.hidden = !isAccount;

    if(isSignup) {
        authPanel.setAttribute("aria-labelledby", "signup_title");
        authCloseButton.setAttribute("aria-label", "회원가입 창 닫기");
        signupName.focus();
    } else if (isAccount) {
        authPanel.setAttribute("aria-labelledby", "account_title");
        authCloseButton.setAttribute("aria-label", "계정 창 닫기");
        logoutButton.focus();
    } else {
        authPanel.setAttribute("aria-labelledby", "auth_title");
        authCloseButton.setAttribute("aria-label", "로그인 창 닫기");
        loginEmail.focus();
    }

    authPanel.scrollTop = 0;
}

function closeAuthPanel() {
  if(!authPanel.open) return;
  if(authPanel.classList.contains("is_closing")) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if(reduceMotion) {
    authPanel.close();
    return;
  }

  authPanel.classList.add("is_closing");
}

let authTrigger = loginButton;

function syncAuthButton() {
    const loggedIn = window.demoShop.signedIn();
    loginButton.setAttribute("aria-label", loggedIn ? "데모 계정" : "로그인");
    loginButton.classList.toggle("is_logged_in", loggedIn);
}

function setAuthOpen(open, trigger = loginButton) {
    if(open) {
        if(authPanel.open) return;

        setSearchOpen(false);
        authTrigger = trigger;
        syncAuthButton();
        authPanel.showModal();
        loginButton.setAttribute("aria-expanded", "true");

        setAuthView(window.demoShop.signedIn() ? "account" : "login");
    } else {
        closeAuthPanel();
    }
}

loginButton.addEventListener("click", () => {
    setAuthOpen(true);
});

authCloseButton.addEventListener("click", () => {
    setAuthOpen(false);
})

authPanel.addEventListener("close", () => {
    authPanel.classList.remove("is_closing");
    loginButton.setAttribute("aria-expanded", "false");
    authTrigger.focus();
});

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loginForm.reset();
    window.alert("이 사이트는 데모입니다. ‘데모 로그인’을 눌러 쇼핑 기능을 체험해 주세요.");
    demoLoginButton.focus();
});

document.addEventListener("demo-session-change", syncAuthButton);
window.addEventListener("pageshow", event => {
    syncAuthButton();
    if (event.persisted && authPanel.open) {
        setAuthView(window.demoShop.signedIn() ? "account" : "login");
    }
});
syncAuthButton();

demoLoginButton.addEventListener("click", () => {
    sessionStorage.setItem("isDemoLoggedIn", "true");
    document.dispatchEvent(new Event("demo-session-change"));

    setAuthOpen(false);
});

logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("isDemoLoggedIn");
    document.dispatchEvent(new Event("demo-session-change"));

    setAuthOpen(false);
});

signupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    validateSignupPassword();

    if(!signupForm.reportValidity()) return;

    alert("입력 조건을 충족했습니다.\n" + "이 사이트는 실제 회원가입은 지원하지 않으니 '데모 로그인'을 활용하여 체험해주시기 바랍니다.")
});

authPanel.addEventListener("animationend", (event) => {
  if(event.target !== authPanel) return;
  if(event.pseudoElement) return;
  if(event.animationName !== "authSlideOut") return;

  authPanel.close();
});

signupButton.addEventListener("click", () => {
    setAuthView("signup");
});

backToLoginButton.addEventListener("click", () => {
    setAuthView("login");
});

signupPassword.addEventListener("input", () => {
    validateSignupPassword();
});

signupPasswordConfirm.addEventListener("input", () => {
    validateSignupPassword();
})

