import { BADGES, badgeMarkup, panelDate, panelNight, profileStats } from "./badges.js";

const view = document.querySelector("#view");
const chrome = document.querySelector("#chrome");

const state = {
  user: null,
  screen: "loading",
  menuIndex: 0,
  badgeIndex: -1,
  stack: [],
  authNote: "",
  menuOpen: false,
};

const TRI = `<svg viewBox="0 0 8 10" width="18" height="22" shape-rendering="crispEdges" aria-hidden="true"><polygon points="0,0 8,5 0,10" fill="#FCD202"/></svg>`;
const TRI_LEFT = `<svg viewBox="0 0 8 10" width="22" height="28" shape-rendering="crispEdges" aria-hidden="true"><polygon points="8,0 0,5 8,10" fill="#FCD202"/></svg>`;
const TRI_RIGHT = `<svg viewBox="0 0 8 10" width="22" height="28" shape-rendering="crispEdges" aria-hidden="true"><polygon points="0,0 8,5 0,10" fill="#FCD202"/></svg>`;
const LOCK = `<svg class="lock" viewBox="0 0 24 24" aria-label="Locked"><rect x="5" y="11" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function safePicture(url) {
  if (typeof url !== "string") return "";
  if (/^https:\/\//i.test(url) || /^data:image\//i.test(url)) return url;
  return "";
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function initials(name) {
  const parts = String(name || "?").trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0] || "").join("").toUpperCase() || "?";
}

function accountButton() {
  const picture = safePicture(state.user?.picture);
  const label = `Account menu for ${state.user?.name || "hacker"}`;
  const face = picture
    ? `<img src="${esc(picture)}" alt="">`
    : esc(initials(state.user?.name));
  return `
    <div class="account">
      <button class="avatar" type="button" aria-haspopup="menu" aria-expanded="${state.menuOpen ? "true" : "false"}" aria-label="${esc(label)}">${face}</button>
      <div class="dropdown" role="menu" ${state.menuOpen ? "" : "hidden"}>
        <button type="button" role="menuitem" data-action="logout">Log out</button>
      </div>
    </div>`;
}

function renderChrome() {
  const authed = Boolean(state.user) && state.screen !== "login" && state.screen !== "loading";
  document.body.classList.toggle("has-nav", authed && state.screen !== "home");
  if (!authed) {
    chrome.innerHTML = "";
    return;
  }
  if (state.screen === "home") {
    chrome.innerHTML = `<div class="home-account">${accountButton()}</div>`;
    return;
  }
  const profileCurrent = state.screen === "profile" ? 'aria-current="page"' : "";
  const badgesCurrent = state.screen === "collection" || state.screen === "viewer" ? 'aria-current="page"' : "";
  chrome.innerHTML = `
    <header class="nav">
      <button class="back" type="button" data-action="back">${TRI_LEFT.replace('width="22" height="28"', 'width="14" height="16"')}<span>back</span></button>
      <nav class="nav-links" aria-label="Hack Night">
        <a href="#profile" data-go="profile" ${profileCurrent}>profile</a>
        <a href="#collection" data-go="collection" ${badgesCurrent}>badge collection</a>
      </nav>
      ${accountButton()}
    </header>`;
}

function renderLogin() {
  const note = state.authNote ? `<p class="auth-note">${state.authNote}</p>` : "";
  view.innerHTML = `
    <section class="stage-center">
      <h1 class="hero">Welcome to Hack Night!</h1>
      <div class="login-mark">${TRI}</div>
      <button class="btn" type="button" data-action="demo-login">Log In</button>
      ${note}
    </section>`;
}

function renderHome() {
  const items = [
    { id: "collection", label: "Badge Collection" },
    { id: "profile", label: "Profile" },
  ];
  view.innerHTML = `
    <section class="stage-center">
      <h1 class="hero">Welcome to Hack Night!</h1>
      <div class="menu" role="menu" aria-label="Hack Night">
        ${items.map((item, index) => `
          <button class="menu-item${index === state.menuIndex ? " is-selected" : ""}" type="button" role="menuitem" data-menu="${item.id}" data-index="${index}">
            <span class="marker"${index === state.menuIndex ? "" : " hidden"}>${TRI}</span>
            ${esc(item.label)}
          </button>`).join("")}
      </div>
    </section>`;
}

function renderProfile() {
  const stats = profileStats();
  view.innerHTML = `
    <section class="profile">
      <h1 class="profile-name">${esc(state.user.name)}</h1>
      <div class="stats">
        <p>First Hack Night: ${esc(stats.first)}</p>
        <p>Total Badges: ${esc(stats.total)}</p>
      </div>
      <div class="doodle" aria-hidden="true">
        <svg viewBox="0 0 200 180" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M78 30c-30 4-48 32-44 62 4 32 34 56 68 52 36-4 58-32 54-64-4-28-28-48-52-50"/>
          <circle cx="88" cy="80" r="2.4" fill="#fff" stroke="none"/>
          <circle cx="120" cy="78" r="2.4" fill="#fff" stroke="none"/>
          <path d="M94 104c8 10 22 10 32-2"/>
          <path d="M136 112c14-20 40-16 40 2-16 4-24 8-24 8s10 6 22 8c-4 20-30 22-42 2"/>
          <circle cx="154" cy="122" r="5.5"/>
          <path d="M170 136c8 8 6 16-4 18"/>
        </svg>
      </div>
      <button class="btn customize" type="button">Customize</button>
    </section>`;
}

function renderCollection() {
  view.innerHTML = `
    <section class="collection">
      <div class="badge-grid">
        ${BADGES.map((badge, index) => `
          <button class="badge-cell${badge.unlocked ? "" : " is-locked"}${index === state.badgeIndex ? " is-selected" : ""}" type="button" data-index="${index}" aria-label="${esc(badge.name)}, ${badge.unlocked ? "unlocked" : "locked"}">
            <span class="art">${badgeMarkup(badge)}</span>
          </button>`).join("")}
      </div>
    </section>`;
}

function renderViewer() {
  const badge = BADGES[state.badgeIndex] || BADGES[0];
  state.badgeIndex = BADGES.indexOf(badge);
  view.innerHTML = `
    <section class="viewer">
      <article class="panel">
        <h2><span>${esc(badge.name)}</span>${badge.unlocked ? "" : LOCK}</h2>
        <p class="night">${esc(panelNight(badge))}</p>
        <p class="when">${esc(panelDate(badge))}</p>
        <div class="credits">
          <p>Designer: ${esc(badge.designer)}</p>
          <p>Badge Cutter: ${esc(badge.cutter)}</p>
        </div>
      </article>
      <div class="stage">
        <button class="tri prev" type="button" data-step="-1" aria-label="Previous badge">${TRI_LEFT}</button>
        <div class="stage-body">
          <div class="stage-art${badge.unlocked ? "" : " is-locked"}">${badgeMarkup(badge)}</div>
          <div class="badge-shadow" aria-hidden="true"></div>
        </div>
        <button class="tri next" type="button" data-step="1" aria-label="Next badge">${TRI_RIGHT}</button>
      </div>
    </section>`;
}

function render() {
  if (state.screen !== "login" && state.screen !== "home" && !state.user) {
    state.screen = "login";
  }
  renderChrome();
  if (state.screen === "login") renderLogin();
  else if (state.screen === "home") renderHome();
  else if (state.screen === "profile") renderProfile();
  else if (state.screen === "collection") renderCollection();
  else if (state.screen === "viewer") renderViewer();
  document.title = state.screen === "profile"
    ? `${state.user?.name || "Profile"} — Hack Night`
    : state.screen === "viewer"
      ? `${BADGES[state.badgeIndex]?.name || "Badge"} — Hack Night`
      : "Hack Night";
}

function go(screen, { push = true } = {}) {
  if (screen === state.screen && screen !== "viewer") return;
  if (push && state.screen !== "login" && state.screen !== "loading") {
    state.stack.push(state.screen === "viewer" ? "viewer" : state.screen);
  }
  if (screen === "home") state.stack = [];
  state.menuOpen = false;
  state.screen = screen;
  render();
}

function back() {
  const previous = state.stack.pop() || "home";
  state.menuOpen = false;
  state.screen = previous;
  render();
}

function openBadge(index) {
  state.badgeIndex = index;
  go("viewer");
}

function stepBadge(delta) {
  const count = BADGES.length;
  state.badgeIndex = (state.badgeIndex + delta + count) % count;
  const focusSide = delta < 0 ? ".tri.prev" : ".tri.next";
  render();
  document.querySelector(focusSide)?.focus();
}

function columnCount() {
  const grid = document.querySelector(".badge-grid");
  if (!grid) return 4;
  return getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
}

function moveBadgeSelection(delta) {
  const count = BADGES.length;
  if (state.badgeIndex < 0) state.badgeIndex = 0;
  else state.badgeIndex = (state.badgeIndex + delta + count) % count;
  paintBadgeSelection(true);
}

function moveBadgeVertical(direction) {
  const cols = columnCount();
  if (state.badgeIndex < 0) state.badgeIndex = 0;
  else {
    const next = state.badgeIndex + direction * cols;
    if (next >= 0 && next < BADGES.length) state.badgeIndex = next;
  }
  paintBadgeSelection(true);
}

function paintBadgeSelection(focus) {
  const cells = [...document.querySelectorAll(".badge-cell")];
  cells.forEach((cell, index) => cell.classList.toggle("is-selected", index === state.badgeIndex));
  if (focus) cells[state.badgeIndex]?.focus();
}

function paintMenu(focus) {
  const items = [...document.querySelectorAll(".menu-item")];
  items.forEach((item, index) => {
    const on = index === state.menuIndex;
    item.classList.toggle("is-selected", on);
    const marker = item.querySelector(".marker");
    if (marker) marker.hidden = !on;
  });
  if (focus) items[state.menuIndex]?.focus();
}

function setupMessage() {
  const redirect = `${location.origin}/auth/callback`;
  return `Log In uses Purdue Hackers ID. Create an application at id.purduehackers.com with scopes openid, profile, and email, register <code>${esc(redirect)}</code>, then paste the client id into <code>HTML/config.mjs</code>.`;
}

document.addEventListener("click", (event) => {
  const account = event.target.closest?.(".account");
  const avatar = event.target.closest?.(".avatar");
  if (avatar) {
    state.menuOpen = !state.menuOpen;
    render();
    return;
  }
  if (!account && state.menuOpen) {
    state.menuOpen = false;
    const acted = event.target.closest?.("[data-action], [data-go], [data-menu], .badge-cell, [data-step]");
    if (!acted) {
      render();
      return;
    }
  }
  const demoLogin = event.target.closest?.("[data-action='demo-login']");
  if (demoLogin) {
    state.user = { name: "John Smith", picture: "" };
    state.screen = "home";
    render();
    return;
  }
  const logout = event.target.closest?.("[data-action='logout']");
  if (logout) {
    fetch("/auth/logout", { method: "POST" }).finally(() => {
      state.user = null;
      state.stack = [];
      state.menuOpen = false;
      state.screen = "login";
      render();
    });
    return;
  }
  const backButton = event.target.closest?.("[data-action='back']");
  if (backButton) {
    back();
    return;
  }
  const nav = event.target.closest?.("[data-go]");
  if (nav) {
    event.preventDefault();
    go(nav.dataset.go);
    return;
  }
  const menuItem = event.target.closest?.("[data-menu]");
  if (menuItem) {
    go(menuItem.dataset.menu);
    return;
  }
  const cell = event.target.closest?.(".badge-cell");
  if (cell && state.screen === "collection") {
    openBadge(Number(cell.dataset.index));
    return;
  }
  const step = event.target.closest?.("[data-step]");
  if (step && state.screen === "viewer") {
    stepBadge(Number(step.dataset.step));
  }
});

document.addEventListener("pointerover", (event) => {
  const menuItem = event.target.closest?.(".menu-item");
  if (menuItem && state.screen === "home") {
    state.menuIndex = Number(menuItem.dataset.index);
    paintMenu(false);
    return;
  }
  const cell = event.target.closest?.(".badge-cell");
  if (cell && state.screen === "collection") {
    state.badgeIndex = Number(cell.dataset.index);
    paintBadgeSelection(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.menuOpen) {
    state.menuOpen = false;
    render();
    return;
  }
  if (state.screen === "home") {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const dir = event.key === "ArrowDown" ? 1 : -1;
      state.menuIndex = (state.menuIndex + dir + 2) % 2;
      paintMenu(true);
    } else if (event.key === "Enter") {
      const item = document.querySelectorAll(".menu-item")[state.menuIndex];
      if (item && document.activeElement !== item) {
        event.preventDefault();
        go(item.dataset.menu);
      }
    }
    return;
  }
  if (state.screen === "collection") {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveBadgeSelection(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveBadgeSelection(-1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveBadgeVertical(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveBadgeVertical(-1);
    } else if (event.key === "Enter" && state.badgeIndex >= 0 && !event.target.closest?.(".badge-cell")) {
      event.preventDefault();
      openBadge(state.badgeIndex);
    }
    return;
  }
  if (state.screen === "viewer") {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepBadge(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepBadge(-1);
    } else if (event.key === "Escape" || event.key === "Backspace") {
      event.preventDefault();
      back();
    }
  } else if ((state.screen === "profile" || state.screen === "collection") && event.key === "Escape") {
    back();
  }
});

async function boot() {
  const params = new URLSearchParams(location.search);
  const requestedScreen = params.get("page");
  const validScreens = new Set(["profile", "collection", "viewer"]);
  if (params.get("auth") === "setup") state.authNote = setupMessage();
  if (params.get("auth") === "error") {
    state.authNote = esc(params.get("message") || "Sign-in didn't complete. Try again.");
  }
  if (params.has("auth")) history.replaceState({}, "", location.pathname);

  try {
    const res = await fetch("/auth/me");
    const data = await res.json();
    state.user = data.user || null;
  } catch {
    state.user = null;
  }
  if (params.get("preview") === "1" || (!state.user && params.get("login") !== "1")) {
    state.user = { name: "John Smith", picture: "" };
  }
  const requestedBadge = Number(params.get("badge"));
  if (Number.isInteger(requestedBadge) && requestedBadge >= 0 && requestedBadge < BADGES.length) {
    state.badgeIndex = requestedBadge;
  }
  const loading = document.querySelector("#loading");
  loading?.remove();
  state.screen = !state.user
    ? "login"
    : validScreens.has(requestedScreen)
      ? requestedScreen
      : requestedScreen === "viewer"
        ? "viewer"
        : "home";
  render();
}

boot();
