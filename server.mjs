import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { config } from "./config.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const discoveryUrl = "https://id.purduehackers.com/api/auth/.well-known/openid-configuration";
const sessions = new Map();

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

function b64url(buf) {
  return Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomString() {
  return b64url(crypto.randomBytes(32));
}

function challengeFor(verifier) {
  return b64url(crypto.createHash("sha256").update(verifier).digest());
}

let discovery = null;
async function endpoints() {
  if (!discovery) {
    const res = await fetch(discoveryUrl);
    if (!res.ok) throw new Error(`ID discovery failed (${res.status})`);
    discovery = await res.json();
  }
  return discovery;
}

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}

function sessionCookie(value, { clear = false } = {}) {
  return [
    `ph_sid=${clear ? "" : value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    clear ? "Max-Age=0" : "Max-Age=604800",
  ].join("; ");
}

function redirect(res, location, extra = {}) {
  res.writeHead(302, { Location: location, ...extra });
  res.end();
}

function sendJson(res, status, body, extra = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra });
  res.end(JSON.stringify(body));
}

function originOf(req) {
  const host = req.headers.host || `localhost:${config.port}`;
  return `http://${host}`;
}

function normalizeUser(info) {
  const name = info.name
    || [info.given_name, info.family_name].filter(Boolean).join(" ")
    || info.preferred_username
    || info.email
    || "Hacker";
  return {
    name,
    picture: typeof info.picture === "string" ? info.picture : "",
    email: info.email || "",
    sub: info.sub || "",
  };
}

async function tokenRequest(body) {
  const { token_endpoint: tokenEndpoint } = await endpoints();
  return fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: config.clientId.trim(), ...body }),
  });
}

async function userinfo(token) {
  const { userinfo_endpoint: userinfoEndpoint } = await endpoints();
  return fetch(userinfoEndpoint, { headers: { Authorization: `Bearer ${token}` } });
}

async function loadUser(session) {
  if (!session?.tokens?.access_token) return null;
  let res = await userinfo(session.tokens.access_token);
  if (res.status === 401 && session.tokens.refresh_token) {
    const refreshed = await tokenRequest({
      grant_type: "refresh_token",
      refresh_token: session.tokens.refresh_token,
    });
    if (!refreshed.ok) return null;
    session.tokens = await refreshed.json();
    res = await userinfo(session.tokens.access_token);
  }
  if (!res.ok) return null;
  session.user = normalizeUser(await res.json());
  return session.user;
}

function currentSession(req) {
  const sid = readCookie(req, "ph_sid");
  if (!sid || !sessions.has(sid)) return null;
  return { sid, session: sessions.get(sid) };
}

function serveStatic(req, res, urlPath) {
  const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.resolve(root, `.${safe}`);
  if (!filePath.startsWith(path.resolve(root))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": types[ext] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(data);
  });
}

async function handle(req, res) {
  const url = new URL(req.url || "/", originOf(req));

  if (url.pathname === "/auth/me" && req.method === "GET") {
    const found = currentSession(req);
    if (!found) {
      sendJson(res, 200, { user: null });
      return;
    }
    try {
      const user = await loadUser(found.session);
      if (!user) {
        sessions.delete(found.sid);
        sendJson(res, 200, { user: null }, { "Set-Cookie": sessionCookie("", { clear: true }) });
        return;
      }
      sendJson(res, 200, { user });
    } catch {
      sendJson(res, 200, { user: found.session.user || null });
    }
    return;
  }

  if (url.pathname === "/auth/login" && req.method === "GET") {
    if (!config.clientId.trim()) {
      redirect(res, "/login.html?auth=setup");
      return;
    }
    let authorizationEndpoint;
    try {
      ({ authorization_endpoint: authorizationEndpoint } = await endpoints());
    } catch {
      redirect(res, `/login.html?auth=error&message=${encodeURIComponent("Could not reach Purdue Hackers ID.")}`);
      return;
    }
    const sid = randomString();
    const state = randomString();
    const verifier = randomString();
    sessions.set(sid, { pending: { state, verifier } });
    const redirectUri = `${originOf(req)}/auth/callback`;
    const authorize = new URL(authorizationEndpoint);
    authorize.searchParams.set("client_id", config.clientId.trim());
    authorize.searchParams.set("redirect_uri", redirectUri);
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("scope", "openid profile email");
    authorize.searchParams.set("state", state);
    authorize.searchParams.set("code_challenge", challengeFor(verifier));
    authorize.searchParams.set("code_challenge_method", "S256");
    redirect(res, authorize.toString(), { "Set-Cookie": sessionCookie(sid) });
    return;
  }

  if (url.pathname === "/auth/callback" && req.method === "GET") {
    const found = currentSession(req);
    const fail = (message) => {
      if (found) delete found.session.pending;
      redirect(res, `/login.html?auth=error&message=${encodeURIComponent(message)}`);
    };
    if (!found?.session.pending) {
      fail("Sign-in expired. Try again.");
      return;
    }
    const { state, verifier } = found.session.pending;
    delete found.session.pending;
    const error = url.searchParams.get("error");
    if (error) {
      fail(url.searchParams.get("error_description") || error);
      return;
    }
    if (!url.searchParams.get("code") || url.searchParams.get("state") !== state) {
      fail("Sign-in could not be verified.");
      return;
    }
    const tokenRes = await tokenRequest({
      grant_type: "authorization_code",
      code: url.searchParams.get("code"),
      redirect_uri: `${originOf(req)}/auth/callback`,
      code_verifier: verifier,
    });
    if (!tokenRes.ok) {
      fail("Purdue Hackers ID refused the sign-in. Check the client id and redirect URL.");
      return;
    }
    found.session.tokens = await tokenRes.json();
    try {
      await loadUser(found.session);
    } catch {
      fail("Signed in, but the profile could not be loaded.");
      return;
    }
    redirect(res, "/");
    return;
  }

  if (url.pathname === "/auth/logout" && req.method === "POST") {
    const found = currentSession(req);
    if (found) sessions.delete(found.sid);
    sendJson(res, 200, { ok: true }, { "Set-Cookie": sessionCookie("", { clear: true }) });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    res.end("Method not allowed");
    return;
  }

  const urlPath = url.pathname === "/" ? "/index.html" : url.pathname;
  serveStatic(req, res, urlPath);
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Something went wrong.");
  });
});

server.listen(config.port, () => {
  const base = `http://localhost:${config.port}`;
  console.log(`Hack Night  ${base}`);
  console.log(`Redirect URL to register on Purdue Hackers ID: ${base}/auth/callback`);
  if (!config.clientId.trim()) {
    console.log("Client id is empty. Set clientId in HTML/config.mjs before Log In will leave this site.");
  }
});
