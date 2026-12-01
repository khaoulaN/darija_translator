// ---- Settings (match your WildFly deployment) ----
const BASE_URL =
    "http://localhost:8080/translatorservice-1.0-SNAPSHOT/api/translator";
const TRANSLATE_URL = BASE_URL + "/translate";
const ME_URL = BASE_URL + "/me";
// --------------------------------------------------

const $ = (id) => document.getElementById(id);

const loginView = $("loginView");
const appView = $("appView");
const usernameEl = $("username");
const passwordEl = $("password");
const loginBtn = $("loginBtn");
const loginError = $("loginError");
const userLabel = $("userLabel");
const logoutBtn = $("logoutBtn");

const input = $("input");
const output = $("output");
const statusEl = $("status");
const translateBtn = $("translateBtn");
const copyBtn = $("copyBtn");

// Credentials live only in session storage: cleared when the browser closes.
let credentials = null;

function authHeader() {
    return "Basic " + btoa(unescape(encodeURIComponent(
        credentials.username + ":" + credentials.password)));
}

function showLogin(message) {
    credentials = null;
    chrome.storage.session.remove("credentials");
    appView.hidden = true;
    loginView.hidden = false;
    passwordEl.value = "";
    loginError.hidden = !message;
    loginError.textContent = message || "";
}

function showApp() {
    loginView.hidden = true;
    appView.hidden = false;
    userLabel.textContent = credentials.username;
    consumePending();
}

async function login() {
    const username = usernameEl.value.trim();
    const password = passwordEl.value;
    if (!username || !password) {
        loginError.hidden = false;
        loginError.textContent = "Enter your username and password.";
        return;
    }

    loginBtn.disabled = true;
    loginError.hidden = true;

    try {
        const candidate = { username, password };
        const response = await fetch(ME_URL, {
            headers: {
                Authorization: "Basic " + btoa(unescape(encodeURIComponent(
                    username + ":" + password)))
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error("Wrong username or password.");
        }
        if (!response.ok) {
            throw new Error("Server error " + response.status);
        }

        credentials = candidate;
        await chrome.storage.session.set({ credentials });
        showApp();
    } catch (err) {
        loginError.hidden = false;
        loginError.textContent =
            err instanceof TypeError
                ? "Cannot reach the server. Is WildFly running on localhost:8080?"
                : err.message;
    } finally {
        loginBtn.disabled = false;
    }
}

function setStatus(message, isError = false) {
    statusEl.hidden = !message;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("error", isError);
}

async function translate(text) {
    text = (text || "").trim();
    if (!text) {
        setStatus("Please enter some text.", true);
        return;
    }
    if (!credentials) {
        showLogin("Please sign in first.");
        return;
    }

    translateBtn.disabled = true;
    output.textContent = "";
    setStatus("Translating...");

    try {
        const response = await fetch(TRANSLATE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: authHeader()
            },
            body: JSON.stringify({ text })
        });

        const raw = await response.text();
        let data = null;
        try { data = JSON.parse(raw); } catch (_) { /* not JSON */ }

        if (response.status === 401 || response.status === 403) {
            showLogin("Session expired. Please sign in again.");
            return;
        }
        if (!response.ok) {
            throw new Error((data && data.error) || "Server error " + response.status);
        }

        output.textContent = data.translation;
        setStatus("");
    } catch (err) {
        setStatus(
            err instanceof TypeError
                ? "Cannot reach the server. Is WildFly running on localhost:8080?"
                : err.message,
            true
        );
    } finally {
        translateBtn.disabled = false;
    }
}

// Text sent from the context menu (background.js)
function consumePending() {
    if (!credentials) return; // keep the text until the user signs in
    chrome.storage.local.get(["pendingText"], ({ pendingText }) => {
        if (!pendingText) return;
        chrome.storage.local.remove(["pendingText"]);
        input.value = pendingText;
        translate(pendingText);
    });
}

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.pendingText && changes.pendingText.newValue) {
        consumePending();
    }
});

loginBtn.addEventListener("click", login);
[usernameEl, passwordEl].forEach((el) =>
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") login(); })
);
logoutBtn.addEventListener("click", () => {
    input.value = "";
    output.textContent = "";
    setStatus("");
    showLogin();
});
translateBtn.addEventListener("click", () => translate(input.value));

copyBtn.addEventListener("click", async () => {
    if (!output.textContent) return;
    await navigator.clipboard.writeText(output.textContent);
    setStatus("Copied.");
    setTimeout(() => setStatus(""), 1200);
});

// Start: restore the session if the user already signed in
chrome.storage.session.get("credentials", (stored) => {
    if (stored.credentials) {
        credentials = stored.credentials;
        showApp();
    } else {
        showLogin();
    }
});
