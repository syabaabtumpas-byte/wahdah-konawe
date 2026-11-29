/* ============================================================
   Backend situs DPD Wahdah Islamiyah Konawe — Cloudflare Workers
   API admin (login, simpan konten, unggah foto) + kolom YouTube.
   Aset statis dilayani dari env.ASSETS.
   ============================================================ */

const SESSION_TTL = 12 * 3600;
const PBKDF2_ROUNDS = 100_000;
const MAX_UPLOAD = 8 * 1024 * 1024;
const MAX_JSON_BODY = 2 * 1024 * 1024;
const KEY_RE = /^[a-zA-Z0-9._-]{1,80}$/;
const COOKIE = "wi_admin";

const YT_DEFAULT_CHANNEL = "@wahdahkonawe";
const YT_TTL = 120;
const YT_TIMEOUT = 4500;
const YT_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const encoder = new TextEncoder();

/* ----------------------------------------------------------- respon dasar */
function json(payload, init = {}) {
  return new Response(JSON.stringify(payload), {
    status: init.status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(init.headers || {}),
    },
  });
}

function text(body, status = 200) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/* -------------------------------------------------------------- utilitas */
function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function randomHex(len) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(len)));
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function cookieValue(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const parts = raw.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

function sessionCookie(token, maxAge) {
  return `${COOKIE}=${token || ""}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "?";
}

/* ------------------------------------------------------- skema & akses DB */
let schemaPromise = null;

function database(env) {
  if (!env.DB) throw new Error("Binding DB belum tersedia.");
  if (!schemaPromise) {
    schemaPromise = env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS content (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user TEXT NOT NULL, expires INTEGER NOT NULL)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS attempts (ip TEXT PRIMARY KEY, count INTEGER NOT NULL, first INTEGER NOT NULL)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS content_backup (key TEXT PRIMARY KEY, value TEXT NOT NULL, saved_at INTEGER NOT NULL)"),
    ]).catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise.then(() => env.DB);
}

async function readContent(env) {
  try {
    const d = await database(env);
    const { results } = await d.prepare("SELECT key, value FROM content").all();
    const map = {};
    for (const row of results || []) map[row.key] = row.value;
    return map;
  } catch (err) {
    console.log("[content] gagal membaca:", err && err.message);
    return {};
  }
}

/* -------------------------------------------------------------- kata sandi */
async function hashPassword(password, saltHex) {
  const salt = hexToBytes(saltHex || randomHex(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ROUNDS, hash: "SHA-256" },
    key,
    256
  );
  return { salt: bytesToHex(salt), hash: bytesToHex(new Uint8Array(bits)), rounds: PBKDF2_ROUNDS };
}

async function verifyPassword(record, password) {
  if (!record || !record.salt || !record.hash) return false;
  try {
    const salt = hexToBytes(record.salt);
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: Number(record.rounds) || PBKDF2_ROUNDS, hash: "SHA-256" },
      key,
      256
    );
    return safeEqual(bytesToHex(new Uint8Array(bits)), record.hash);
  } catch (err) {
    return false;
  }
}

async function adminRecord(env) {
  const d = await database(env);
  const row = await d.prepare("SELECT value FROM settings WHERE key = 'admin'").first();
  if (row) return JSON.parse(row.value);
  if (!env.ADMIN_PASSWORD) return null;
  const record = {
    username: env.ADMIN_USERNAME || "admin",
    password: await hashPassword(env.ADMIN_PASSWORD),
  };
  await d
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('admin', ?)")
    .bind(JSON.stringify(record))
    .run();
  return record;
}

async function saveAdmin(env, record) {
  const d = await database(env);
  await d
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('admin', ?)")
    .bind(JSON.stringify(record))
    .run();
}

/* ------------------------------------------------------------------ sesi */
async function currentUser(request, env) {
  const token = cookieValue(request, COOKIE);
  if (!token) return null;
  const d = await database(env);
  const row = await d.prepare("SELECT user, expires FROM sessions WHERE token = ?").bind(token).first();
  if (!row) return null;
  if (row.expires < nowSec()) {
    await d.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }
  return row.user;
}

async function requireUser(request, env) {
  return (await currentUser(request, env)) !== null;
}

async function loginThrottled(request, env) {
  const d = await database(env);
  const ip = clientIp(request);
  const row = await d.prepare("SELECT count, first FROM attempts WHERE ip = ?").bind(ip).first();
  if (!row) return false;
  if (nowSec() - row.first > 300) {
    await d.prepare("DELETE FROM attempts WHERE ip = ?").bind(ip).run();
    return false;
  }
  return row.count >= 6;
}

async function noteFailure(request, env) {
  const d = await database(env);
  const ip = clientIp(request);
  const row = await d.prepare("SELECT count, first FROM attempts WHERE ip = ?").bind(ip).first();
  if (!row || nowSec() - row.first > 300) {
    await d.prepare("INSERT OR REPLACE INTO attempts (ip, count, first) VALUES (?, 1, ?)").bind(ip, nowSec()).run();
    return;
  }
  await d.prepare("UPDATE attempts SET count = count + 1 WHERE ip = ?").bind(ip).run();
}

async function clearFailures(request, env) {
  const d = await database(env);
  await d.prepare("DELETE FROM attempts WHERE ip = ?").bind(clientIp(request)).run();
}

/* --------------------------------------------------------------- validasi */
function cleanHtml(value) {
  const lowered = value.toLowerCase();
  if (lowered.includes("<script") || lowered.includes("javascript:") || lowered.includes("<iframe")) {
    throw new Error("Markup tidak diizinkan (script/iframe/javascript).");
  }
  return value;
}

function imageExtension(blob) {
  const b = new Uint8Array(blob.slice(0, 12));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ".jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return ".png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45) return ".webp";
  const head = String.fromCharCode(b[0], b[1], b[2], b[3], b[4], b[5]);
  if (head === "GIF87a" || head === "GIF89a") return ".gif";
  return null;
}

async function readJson(request) {
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_JSON_BODY) return null;
  try {
    const data = await request.json();
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch (err) {
    return null;
  }
}

/* ---------------------------------------------------------------- YouTube */
function ytChannelRef(content) {
  let raw = String((content && content["youtube.channel"]) || "").trim() || YT_DEFAULT_CHANNEL;
  let found = raw.match(/\/channel\/(UC[-\w]{22})/);
  if (found) {
    return { ref: "channel/" + found[1], url: "https://www.youtube.com/channel/" + found[1] };
  }
  found = raw.match(/\/@([\w.-]+)/);
  const handle = found ? found[1] : raw.replace(/^@/, "").replace(/\/+$/, "");
  return { ref: "@" + handle, url: "https://www.youtube.com/@" + handle };
}

async function ytGet(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), YT_TIMEOUT);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": YT_UA, "Accept-Language": "id-ID,id;q=0.9,en;q=0.8" },
      signal: controller.signal,
      redirect: "follow",
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function decodeEntities(value) {
  return String(value || "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function ytChannelId(ref, channelUrl) {
  if (ref.startsWith("channel/")) return Promise.resolve(ref.slice("channel/".length));
  return ytGet(channelUrl).then((html) => {
    const found = html.match(/"externalId":"(UC[-\w]{22})"/) || html.match(/channel_id=(UC[-\w]{22})/);
    return found ? found[1] : null;
  });
}

function ytVideos(channelId) {
  return ytGet("https://www.youtube.com/feeds/videos.xml?channel_id=" + channelId).then((xml) => {
    const videos = [];
    const entries = xml.split("<entry>").slice(1, 7);
    for (const entry of entries) {
      const id = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
      if (!id) continue;
      videos.push({
        id,
        title: decodeEntities((entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "").trim(),
        published: (entry.match(/<published>([^<]+)<\/published>/) || [])[1] || "",
        thumbnail: (entry.match(/<media:thumbnail url="([^"]+)"/) || [])[1] || "",
      });
    }
    return videos;
  });
}

function ytChannelName(channelId) {
  return ytGet("https://www.youtube.com/feeds/videos.xml?channel_id=" + channelId)
    .then((xml) => {
      const found = xml.match(/<title>([\s\S]*?)<\/title>/);
      return found ? decodeEntities(found[1]).trim() : null;
    })
    .catch(() => null);
}

function ytLive(ref) {
  return ytGet("https://www.youtube.com/" + ref + "/live").then((html) => {
    const active = /"isLive":true/.test(html) || /"style":"LIVE"/.test(html);
    let videoId = null;
    if (active) {
      const found =
        html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([-\w]{11})"/) ||
        html.match(/"videoId":"([-\w]{11})"/);
      videoId = found ? found[1] : null;
    }
    return { active, videoId };
  });
}

function ytSkeleton(ref, url, handle) {
  return {
    ok: true,
    channel: { id: null, name: null, url, handle },
    live: { active: false, videoId: null, url: url + "/live" },
    videos: [],
    checkedAt: nowSec(),
    stale: false,
  };
}

async function ytBuild(content) {
  const { ref, url } = ytChannelRef(content);
  const handle = ref.startsWith("@") ? ref : null;
  const data = ytSkeleton(ref, url, handle);
  let ok = false;

  const channelId = await ytChannelId(ref, url).catch((err) => {
    console.log("[youtube] channel:", err && err.message);
    return null;
  });
  if (channelId) {
    data.channel.id = channelId;
    ok = true;
    const [name, videos] = await Promise.all([
      ytChannelName(channelId),
      ytVideos(channelId).catch((err) => {
        console.log("[youtube] videos:", err && err.message);
        return [];
      }),
    ]);
    data.channel.name = name;
    data.videos = videos;
  }

  const live = await ytLive(ref).catch((err) => {
    console.log("[youtube] live:", err && err.message);
    return null;
  });
  if (live) {
    data.live.active = live.active;
    data.live.videoId = live.videoId;
    ok = true;
  }

  return { data, ok };
}

async function ytCacheGet(env, ref) {
  try {
    const d = await database(env);
    const row = await d.prepare("SELECT value FROM settings WHERE key = ?").bind("yt:" + ref).first();
    return row ? JSON.parse(row.value) : null;
  } catch (err) {
    return null;
  }
}

async function ytCachePut(env, ref, data) {
  try {
    const d = await database(env);
    await d
      .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
      .bind("yt:" + ref, JSON.stringify({ at: nowSec(), data }))
      .run();
  } catch (err) {
    /* cache tidak wajib */
  }
}

async function ytCacheClear(env) {
  try {
    const d = await database(env);
    await d.prepare("DELETE FROM settings WHERE key LIKE 'yt:%'").run();
  } catch (err) {
    /* abaikan */
  }
}

async function youtubePayload(env) {
  const content = await readContent(env);
  const { ref } = ytChannelRef(content);
  const cached = await ytCacheGet(env, ref);
  if (cached && nowSec() - Number(cached.at || 0) < YT_TTL) {
    return json({ ...cached.data, stale: false });
  }
  const { data, ok } = await ytBuild(content);
  if (ok) {
    await ytCachePut(env, ref, data);
    return json({ ...data, ok: true, stale: false });
  }
  if (cached) return json({ ...cached.data, stale: true });
  return json({ ...data, ok: false, stale: false });
}

/* ------------------------------------------------------------------- API */
async function api(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/session" && method === "GET") {
    const user = await currentUser(request, env);
    if (!user) return json({ ok: false }, { status: 401 });
    return json({ ok: true, user });
  }

  if (path === "/api/content" && method === "GET") {
    return json(await readContent(env));
  }

  if (path === "/api/youtube" && method === "GET") {
    return youtubePayload(env);
  }

  if (path === "/api/login" && method === "POST") {
    if (await loginThrottled(request, env)) {
      return json({ ok: false, error: "Terlalu banyak percobaan. Coba lagi 5 menit." }, { status: 429 });
    }
    const data = (await readJson(request)) || {};
    const username = String(data.username || "").trim();
    const password = String(data.password || "");
    const record = await adminRecord(env);
    if (!record) {
      return json(
        { ok: false, error: "ADMIN_PASSWORD belum diatur di server." },
        { status: 503 }
      );
    }
    const ok = safeEqual(username, record.username || "admin") && (await verifyPassword(record.password, password));
    if (!ok) {
      await noteFailure(request, env);
      return json({ ok: false, error: "Nama pengguna atau kata sandi salah." }, { status: 401 });
    }
    await clearFailures(request, env);
    const token = randomHex(32);
    const d = await database(env);
    await d
      .prepare("INSERT OR REPLACE INTO sessions (token, user, expires) VALUES (?, ?, ?)")
      .bind(token, record.username || "admin", nowSec() + SESSION_TTL)
      .run();
    return json({ ok: true }, { headers: { "Set-Cookie": sessionCookie(token, SESSION_TTL) } });
  }

  if (path === "/api/logout" && method === "POST") {
    const token = cookieValue(request, COOKIE);
    if (token) {
      const d = await database(env);
      await d.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    }
    return json({ ok: true }, { headers: { "Set-Cookie": sessionCookie("", 0) } });
  }

  if (path === "/api/content" && method === "POST") {
    if (!(await requireUser(request, env))) {
      return json({ ok: false, error: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
    }
    const data = await readJson(request);
    if (!data) return json({ ok: false, error: "Data tidak valid." }, { status: 400 });
    const fields = data.fields;
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
      return json({ ok: false, error: "Format konten salah." }, { status: 400 });
    }
    const cleaned = {};
    for (const [key, value] of Object.entries(fields)) {
      if (!KEY_RE.test(key) || typeof value !== "string") continue;
      const trimmed = value.trim();
      if (trimmed.length > 20000) {
        return json({ ok: false, error: "Salah satu isian terlalu panjang." }, { status: 400 });
      }
      try {
        cleaned[key] = cleanHtml(trimmed);
      } catch (err) {
        return json({ ok: false, error: err.message }, { status: 400 });
      }
    }
    const d = await database(env);
    const stamps = nowSec();
    const statements = [d.prepare("DELETE FROM content")];
    for (const [key, value] of Object.entries(cleaned)) {
      statements.push(d.prepare("INSERT INTO content (key, value) VALUES (?, ?)").bind(key, value));
    }
    await d.batch(statements);
    if ("youtube.channel" in cleaned) {
      await ytCacheClear(env);
    }
    return json({ ok: true, count: Object.keys(cleaned).length, saved_at: stamps });
  }

  if (path === "/api/upload" && method === "POST") {
    if (!(await requireUser(request, env))) {
      return json({ ok: false, error: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
    }
    if (!env.FILES) return json({ ok: false, error: "Penyimpanan foto belum tersedia." }, { status: 503 });
    const declared = Number(request.headers.get("Content-Length") || 0);
    if (declared > MAX_UPLOAD) {
      return json({ ok: false, error: "Berkas terlalu besar (maksimal 8 MB)." }, { status: 413 });
    }
    const blob = await request.arrayBuffer();
    if (!blob.byteLength || blob.byteLength > MAX_UPLOAD) {
      return json({ ok: false, error: "Berkas terlalu besar (maksimal 8 MB)." }, { status: 413 });
    }
    const ext = imageExtension(blob);
    if (!ext) {
      return json({ ok: false, error: "Hanya gambar JPG, PNG, WEBP, atau GIF." }, { status: 415 });
    }
    const name = "foto-" + nowSec() + "-" + randomHex(4) + ext;
    await env.FILES.put("uploads/" + name, blob, {
      httpMetadata: { contentType: request.headers.get("Content-Type") || "image/jpeg" },
    });
    return json({ ok: true, url: "uploads/" + name });
  }

  if (path === "/api/password" && method === "POST") {
    if (!(await requireUser(request, env))) {
      return json({ ok: false, error: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
    }
    const data = (await readJson(request)) || {};
    const current = String(data.current || "");
    const next = String(data.next || "");
    if (next.length < 8) {
      return json({ ok: false, error: "Kata sandi baru minimal 8 karakter." }, { status: 400 });
    }
    const record = await adminRecord(env);
    if (!record || !(await verifyPassword(record.password, current))) {
      return json({ ok: false, error: "Kata sandi saat ini salah." }, { status: 403 });
    }
    record.password = await hashPassword(next);
    await saveAdmin(env, record);
    return json({ ok: true });
  }

  if (path === "/api/reset" && method === "POST") {
    if (!(await requireUser(request, env))) {
      return json({ ok: false, error: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
    }
    const d = await database(env);
    const stamp = nowSec();
    const { results } = await d.prepare("SELECT key, value FROM content").all();
    const statements = [d.prepare("DELETE FROM content_backup")];
    for (const row of results || []) {
      statements.push(
        d.prepare("INSERT INTO content_backup (key, value, saved_at) VALUES (?, ?, ?)").bind(row.key, row.value, stamp)
      );
    }
    statements.push(d.prepare("DELETE FROM content"));
    await d.batch(statements);
    return json({ ok: true });
  }

  return json({ ok: false, error: "Endpoint tidak ditemukan." }, { status: 404 });
}

/* ---------------------------------------------------------------- uploads */
const MIME = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

async function serveUpload(request, env, path) {
  if (!env.FILES) return text("Tidak ditemukan", 404);
  const key = decodeURIComponent(path.replace(/^\/+/, ""));
  if (!key.startsWith("uploads/") || key.includes("..")) return text("Tidak ditemukan", 404);
  const object = await env.FILES.get(key);
  if (!object) return text("Tidak ditemukan", 404);
  const ext = key.split(".").pop().toLowerCase();
  return new Response(object.body, {
    headers: {
      "Content-Type": (object.httpMetadata && object.httpMetadata.contentType) || MIME[ext] || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/* ------------------------------------------------------------------ utama */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path.startsWith("/api/")) return await api(request, env, url);
      if (path.startsWith("/uploads/")) return await serveUpload(request, env, path);
      if (path === "/content.json") {
        return json(await readContent(env), {
          headers: { "Cache-Control": "no-cache" },
        });
      }
      if (path === "/admin.json" || path === "/server.py" || path === "/content.json.bak") {
        return text("Tidak ditemukan", 404);
      }
      const res = await env.ASSETS.fetch(request);
      if (path.endsWith(".html") || path === "/") {
        const headers = new Headers(res.headers);
        headers.set("Cache-Control", "no-cache");
        return new Response(res.body, { status: res.status, headers });
      }
      return res;
    } catch (err) {
      console.log("[worker] error:", err && err.stack ? err.stack : err);
      if (path.startsWith("/api/")) {
        return json({ ok: false, error: "Terjadi kesalahan pada server." }, { status: 500 });
      }
      return text("Terjadi kesalahan pada server.", 500);
    }
  },
};
