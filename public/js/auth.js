import { apiFetch } from "./api.js";
import { $, setText } from "./dom.js";
import { authStore } from "./storage.js";
const redirectByRole = (role) => {
    const map = {
        student: "/html/student-dashboard.html",
        faculty: "/html/faculty-dashboard.html",
        employer: "/html/employer-dashboard.html"
    };
    window.location.href = map[role];
};
const showMsg = (msgEl, message, kind = "success") => {
    msgEl.classList.remove("error", "success");
    msgEl.classList.add(kind);
    setText(msgEl, message);
};
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const initRegister = () => {
    const form = document.getElementById("registerForm");
    if (!form)
        return;
    const msg = $("#msg");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get("name") ?? "").trim();
        const email = String(fd.get("email") ?? "").trim();
        const password = String(fd.get("password") ?? "");
        const role = String(fd.get("role") ?? "student");
        if (!name || name.length < 2)
            return showMsg(msg, "Name must be at least 2 characters.", "error");
        if (!validateEmail(email))
            return showMsg(msg, "Enter a valid email.", "error");
        if (password.length < 6)
            return showMsg(msg, "Password must be at least 6 characters.", "error");
        try {
            const data = await apiFetch("/auth/register", { method: "POST", json: { name, email, password, role } });
            authStore.set({ token: data.token, user: data.user });
            showMsg(msg, "Registered successfully. Redirecting...", "success");
            redirectByRole(data.user.role);
        }
        catch (err) {
            showMsg(msg, err instanceof Error ? err.message : "Registration failed", "error");
        }
    });
};
const initLogin = () => {
    const form = document.getElementById("loginForm");
    if (!form)
        return;
    const msg = $("#msg");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const email = String(fd.get("email") ?? "").trim();
        const password = String(fd.get("password") ?? "");
        if (!validateEmail(email))
            return showMsg(msg, "Enter a valid email.", "error");
        if (!password)
            return showMsg(msg, "Password is required.", "error");
        try {
            const data = await apiFetch("/auth/login", { method: "POST", json: { email, password } });
            authStore.set({ token: data.token, user: data.user });
            showMsg(msg, "Logged in. Redirecting...", "success");
            redirectByRole(data.user.role);
        }
        catch (err) {
            showMsg(msg, err instanceof Error ? err.message : "Login failed", "error");
        }
    });
};
// auto-redirect if already logged in (Promise usage kept explicit)
Promise.resolve().then(() => {
    const current = authStore.get();
    if (current && (location.pathname.endsWith("/login.html") || location.pathname.endsWith("/register.html"))) {
        redirectByRole(current.user.role);
    }
});
initRegister();
initLogin();
