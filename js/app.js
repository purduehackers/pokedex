import { BADGES, badgeMarkup, panelDate, panelNight, profileStats } from "./badges.js";

const view = document.querySelector("#view");
const chrome = document.querySelector("#chrome");

const state = {
  user: null,
  screen: "loading",
  menuIndex: 0,
  badgeIndex: -1,
  authNote: "",
  menuOpen: false,
};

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

function renderChrome() {
  const authed = Boolean(state.user) && state.screen !== "login" && state.screen !== "loading";
  document.body.classList.toggle("has-nav", authed && state.screen !== "home");
  if (!authed) {
    chrome.replaceChildren();
    return;
  }

  const avatar = chrome.querySelector(".avatar");
  const avatarFace = chrome.querySelector(".avatar-face");
  const picture = safePicture(state.user.picture);
  if (picture) {
    const image = document.createElement("img");
    image.src = picture;
    image.alt = "";
    avatarFace.replaceChildren(image);
  } else {
    avatarFace.textContent = initials(state.user.name);
  }
  avatar.setAttribute("aria-label", `Account menu for ${state.user.name || "hacker"}`);
  avatar.setAttribute("aria-expanded", String(state.menuOpen));
  chrome.querySelector(".dropdown").hidden = !state.menuOpen;

  const back = chrome.querySelector(".back");
  if (back) back.href = pageUrl(state.screen === "viewer" ? "collection" : "home");
  const profileLink = chrome.querySelector(".nav-links a[href^='profile']");
  const collectionLink = chrome.querySelector(".nav-links a[href^='collection']");
  if (profileLink) profileLink.href = pageUrl("profile");
  if (collectionLink) collectionLink.href = pageUrl("collection");
}

function renderLogin() {
  const note = view.querySelector(".auth-note");
  note.innerHTML = state.authNote;
  note.hidden = !state.authNote;
}

function renderHome() {
  view.querySelector("[data-menu='collection']").href = pageUrl("collection");
  view.querySelector("[data-menu='profile']").href = pageUrl("profile");
  paintMenu(false);
}

function renderProfile() {
  const stats = profileStats();
  view.querySelector("[data-user-name]").textContent = state.user.name;
  view.querySelector("[data-profile-first]").textContent = stats.first;
  view.querySelector("[data-profile-total]").textContent = stats.total;
}

function renderCollection() {
  const grid = view.querySelector(".badge-grid");
  const template = view.querySelector("#badge-cell-template");
  const cells = BADGES.map((badge, index) => {
    const item = template.content.firstElementChild.cloneNode(true);
    item.dataset.index = String(index);
    const cell = item.querySelector(".badge-cell");
    const unlocked = badge.status === "unlocked";
    cell.classList.toggle("locked", !unlocked);
    cell.classList.toggle("unlocked", unlocked);
    cell.classList.toggle("is-selected", index === state.badgeIndex);
    cell.href = pageUrl("viewer", { badge: index });
    cell.dataset.index = String(index);
    cell.setAttribute("aria-label", `${badge.name}, ${badge.status}`);
    cell.querySelector(".art").innerHTML = badgeMarkup(badge);
    item.querySelector(".badge-label").textContent = badge.name;
    return item;
  });
  grid.replaceChildren(...cells);
}

function renderViewer() {
  const badge = BADGES[state.badgeIndex] || BADGES[0];
  state.badgeIndex = BADGES.indexOf(badge);
  view.querySelector("[data-badge-name]").textContent = badge.name;
  view.querySelector(".tri.prev").disabled = state.badgeIndex <= 0;
  view.querySelector(".tri.next").disabled = state.badgeIndex >= BADGES.length - 1;
  const unlocked = badge.status === "unlocked";
  view.querySelector(".lock").hidden = unlocked;
  view.querySelector("[data-badge-night]").textContent = panelNight(badge);
  view.querySelector("[data-badge-date]").textContent = panelDate(badge);
  view.querySelector("[data-badge-designer]").textContent = badge.designer;
  view.querySelector("[data-badge-cutter]").textContent = badge.cutter;
  const art = view.querySelector("[data-badge-art]");
  art.classList.toggle("locked", !unlocked);
  art.classList.toggle("unlocked", unlocked);
  art.innerHTML = badgeMarkup(badge);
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

function stepBadge(delta) {
  const count = BADGES.length;
  const nextIndex = state.badgeIndex + delta;
  if (nextIndex < 0 || nextIndex >= count) return;
  state.badgeIndex = nextIndex;
  history.replaceState({}, "", pageUrl("viewer", { badge: state.badgeIndex }));
  const focusSide = delta < 0 ? ".tri.prev" : ".tri.next";
  render();
  document.querySelector(focusSide)?.focus();
}

function pageUrl(page, extra = {}) {
  const params = new URLSearchParams();
  if (new URLSearchParams(location.search).get("preview") === "1") params.set("preview", "1");
  Object.entries(extra).forEach(([key, value]) => params.set(key, String(value)));
  const query = params.toString();
  return `${page}.html${query ? `?${query}` : ""}`;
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
    location.href = "home.html?preview=1";
    return;
  }
  const logout = event.target.closest?.("[data-action='logout']");
  if (logout) {
    fetch("/auth/logout", { method: "POST" }).finally(() => {
      location.href = "login.html";
    });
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
      location.href = pageUrl("collection");
    }
  } else if ((state.screen === "profile" || state.screen === "collection") && event.key === "Escape") {
    location.href = pageUrl("home");
  }
});

function pageFromPath(pathname) {
  const match = pathname.match(/\/(login|home|profile|collection|viewer)\.html$/i);
  return match ? match[1].toLowerCase() : "entry";
}

async function boot() {
  const params = new URLSearchParams(location.search);
  const requestedScreen = pageFromPath(location.pathname);
  let previewMode = params.get("preview") === "1";
  if (params.get("auth") === "setup") state.authNote = setupMessage();
  if (params.get("auth") === "error") {
    state.authNote = esc(params.get("message") || "Sign-in didn't complete. Try again.");
  }
  try {
    const res = await fetch("/auth/me");
    const data = await res.json();
    state.user = data.user || null;
  } catch {
    state.user = null;
  }
  if (previewMode || (requestedScreen === "entry" && !state.user && params.get("login") !== "1" && !params.has("auth"))) {
    state.user = { name: "John Smith", picture: "" };
    previewMode = true;
  }
  if (requestedScreen === "entry") {
    const destination = state.user ? "home.html" : "login.html";
    const redirectParams = new URLSearchParams(location.search);
    if (previewMode) redirectParams.set("preview", "1");
    const query = redirectParams.toString();
    location.replace(`${destination}${query ? `?${query}` : ""}`);
    return;
  }
  if (requestedScreen !== "login" && !state.user) {
    location.replace(`login.html${location.search}`);
    return;
  }
  if (params.has("auth")) history.replaceState({}, "", location.pathname);
  const requestedBadge = Number(params.get("badge"));
  if (Number.isInteger(requestedBadge) && requestedBadge >= 0 && requestedBadge < BADGES.length) {
    state.badgeIndex = requestedBadge;
  }
  const loading = document.querySelector("#loading");
  loading?.remove();
  state.screen = requestedScreen;
  render();
}

boot();
