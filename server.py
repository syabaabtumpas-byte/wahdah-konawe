#!/usr/bin/env python3
"""
Server situs DPD Wahdah Islamiyah Konawe.

Menjalankan situs statis + API admin (login, simpan konten, unggah foto).

    python3 server.py            # http://127.0.0.1:4173
    PORT=8080 python3 server.py  # port lain

Kredensial admin disimpan di admin.json (dibuat otomatis saat pertama jalan).
Kata sandi awal bisa diatur lewat variabel lingkungan ADMIN_PASSWORD.
"""

import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import socketserver
import threading
import time
import urllib.request
import xml.etree.ElementTree as ET
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
CONTENT_PATH = os.path.join(ROOT, "content.json")
ADMIN_PATH = os.path.join(ROOT, "admin.json")
UPLOAD_DIR = os.path.join(ROOT, "assets", "uploads")

MAX_JSON_BODY = 2 * 1024 * 1024
MAX_UPLOAD = 8 * 1024 * 1024
SESSION_TTL = 12 * 3600
PBKDF2_ROUNDS = 200_000
KEY_RE = re.compile(r"^[a-zA-Z0-9._-]{1,80}$")

SESSIONS = {}
FAILS = {}
LOCK = threading.Lock()

DEFAULT_USER = os.environ.get("ADMIN_USERNAME", "admin")
DEFAULT_PASS = os.environ.get("ADMIN_PASSWORD", "wahdah2026")


# ---------------------------------------------------------------- admin.json
def hash_password(password, salt=None, rounds=PBKDF2_ROUNDS):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), bytes.fromhex(salt), rounds
    )
    return {"salt": salt, "hash": digest.hex(), "rounds": rounds}


def verify_password(record, password):
    try:
        digest = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            bytes.fromhex(record["salt"]),
            int(record.get("rounds", PBKDF2_ROUNDS)),
        )
    except Exception:
        return False
    return hmac.compare_digest(digest.hex(), record.get("hash", ""))


def load_admin():
    if os.path.exists(ADMIN_PATH):
        with open(ADMIN_PATH, "r", encoding="utf-8") as handle:
            return json.load(handle)
    record = {
        "username": DEFAULT_USER,
        "password": hash_password(DEFAULT_PASS),
    }
    save_admin(record)
    print(
        "[setup] admin.json dibuat. Username: %s  Kata sandi awal: %s\n"
        "[setup] Segera ganti kata sandi lewat panel admin."
        % (DEFAULT_USER, DEFAULT_PASS)
    )
    return record


def save_admin(record):
    tmp = ADMIN_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        json.dump(record, handle, indent=2)
    os.replace(tmp, ADMIN_PATH)


# --------------------------------------------------------------- content.json
def read_content():
    if not os.path.exists(CONTENT_PATH):
        return {}
    try:
        with open(CONTENT_PATH, "r", encoding="utf-8") as handle:
            data = json.load(handle)
        return data if isinstance(data, dict) else {}
    except Exception as exc:  # noqa: BLE001
        print("[content] gagal membaca content.json:", exc)
        return {}


def write_content(fields):
    tmp = CONTENT_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        json.dump(fields, handle, indent=2, ensure_ascii=False)
    os.replace(tmp, CONTENT_PATH)


# ---------------------------------------------------------------- utilities
def clean_html(value):
    lowered = value.lower()
    if "<script" in lowered or "javascript:" in lowered or "<iframe" in lowered:
        raise ValueError("Markup tidak diizinkan (script/iframe/javascript).")
    return value


def sniff_image_extension(blob):
    if blob[:3] == b"\xff\xd8\xff":
        return ".jpg"
    if blob[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if blob[:4] == b"RIFF" and blob[8:12] == b"WEBP":
        return ".webp"
    if blob[:6] in (b"GIF87a", b"GIF89a"):
        return ".gif"
    return None


class Handler(SimpleHTTPRequestHandler):
    server_version = "WI-Konawe"
    sys_version = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    # ------------------------------------------------------------ responses
    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        path = self.path.split("?")[0]
        if self.path.startswith("/api/") or self.path.startswith("/content.json"):
            self.send_header("Cache-Control", "no-store")
        elif path.endswith(".html") or path == "/":
            # HTML selalu diperiksa ulang agar perubahan panel admin langsung terlihat.
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_json(self, code, payload, cookie=None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(body)

    def send_text(self, code, text, ctype="text/plain; charset=utf-8"):
        body = text.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    # ---------------------------------------------------------------- helpers
    def read_body(self, limit):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > limit:
            return None
        return self.rfile.read(length)

    def read_json(self):
        raw = self.read_body(MAX_JSON_BODY)
        if raw is None:
            return None
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            return None
        return data if isinstance(data, dict) else None

    def session_token(self):
        raw = self.headers.get("Cookie")
        if not raw:
            return None
        cookie = SimpleCookie()
        try:
            cookie.load(raw)
        except Exception:
            return None
        morsel = cookie.get("wi_admin")
        return morsel.value if morsel else None

    def current_user(self):
        token = self.session_token()
        if not token:
            return None
        with LOCK:
            expiry = SESSIONS.get(token)
            if not expiry:
                return None
            if expiry < time.time():
                SESSIONS.pop(token, None)
                return None
        return token

    def client_ip(self):
        return self.client_address[0] if self.client_address else "?"

    def throttled(self):
        now = time.time()
        window = [t for t in FAILS.get(self.client_ip(), []) if now - t < 300]
        FAILS[self.client_ip()] = window
        return len(window) >= 6

    def note_failure(self):
        FAILS.setdefault(self.client_ip(), []).append(time.time())

    # -------------------------------------------------------------------- GET
    def do_GET(self):
        path = urlparse(self.path).path

        if path == "/api/session":
            token = self.current_user()
            if not token:
                self.send_json(401, {"ok": False})
                return
            self.send_json(200, {"ok": True, "user": load_admin().get("username", "admin")})
            return

        if path == "/api/content":
            self.send_json(200, read_content())
            return

        if path == "/api/youtube":
            self.send_json(200, yt_payload())
            return

        if path in ("/admin.json", "/admin.json.tmp", "/server.py"):
            self.send_text(404, "Tidak ditemukan")
            return

        if path == "/content.json":
            data = read_content()
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
            return

        super().do_GET()

    # ------------------------------------------------------------------- POST
    def do_POST(self):
        path = urlparse(self.path).path

        if path == "/api/login":
            self.handle_login()
            return
        if path == "/api/logout":
            self.handle_logout()
            return
        if path == "/api/content":
            self.handle_save_content()
            return
        if path == "/api/upload":
            self.handle_upload()
            return
        if path == "/api/password":
            self.handle_password()
            return
        if path == "/api/reset":
            self.handle_reset()
            return

        self.send_json(404, {"ok": False, "error": "Endpoint tidak ditemukan."})

    # --------------------------------------------------------------- handlers
    def handle_login(self):
        if self.throttled():
            self.send_json(429, {"ok": False, "error": "Terlalu banyak percobaan. Coba lagi 5 menit."})
            return
        data = self.read_json() or {}
        username = str(data.get("username", "")).strip()
        password = str(data.get("password", ""))
        record = load_admin()
        ok = hmac.compare_digest(username, str(record.get("username", "admin"))) and verify_password(
            record.get("password", {}), password
        )
        if not ok:
            self.note_failure()
            self.send_json(401, {"ok": False, "error": "Nama pengguna atau kata sandi salah."})
            return
        FAILS.pop(self.client_ip(), None)
        token = secrets.token_urlsafe(32)
        with LOCK:
            SESSIONS[token] = time.time() + SESSION_TTL
        cookie = "wi_admin=%s; Path=/; HttpOnly; SameSite=Strict; Max-Age=%d" % (token, SESSION_TTL)
        self.send_json(200, {"ok": True}, cookie=cookie)

    def handle_logout(self):
        token = self.session_token()
        if token:
            with LOCK:
                SESSIONS.pop(token, None)
        self.send_json(200, {"ok": True}, cookie="wi_admin=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0")

    def require_user(self):
        if not self.current_user():
            self.send_json(401, {"ok": False, "error": "Sesi berakhir. Silakan masuk lagi."})
            return False
        return True

    def handle_save_content(self):
        if not self.require_user():
            return
        data = self.read_json()
        if data is None:
            self.send_json(400, {"ok": False, "error": "Data tidak valid."})
            return
        fields = data.get("fields")
        if not isinstance(fields, dict):
            self.send_json(400, {"ok": False, "error": "Format konten salah."})
            return
        cleaned = {}
        for key, value in fields.items():
            if not KEY_RE.match(key) or not isinstance(value, str):
                continue
            value = value.strip()
            if len(value) > 20000:
                self.send_json(400, {"ok": False, "error": "Salah satu isian terlalu panjang."})
                return
            try:
                cleaned[key] = clean_html(value)
            except ValueError as exc:
                self.send_json(400, {"ok": False, "error": str(exc)})
                return
        with LOCK:
            if os.path.exists(CONTENT_PATH):
                try:
                    with open(CONTENT_PATH, "rb") as src, open(CONTENT_PATH + ".bak", "wb") as dst:
                        dst.write(src.read())
                except Exception:
                    pass
            write_content(cleaned)
        if "youtube.channel" in cleaned:
            # Handle/URL channel bisa berubah: buang cache agar segera diperiksa ulang.
            yt_invalidate()
            yt_refresh_async()
        self.send_json(200, {"ok": True, "count": len(cleaned), "saved_at": int(time.time())})

    def handle_upload(self):
        if not self.require_user():
            return
        blob = self.read_body(MAX_UPLOAD)
        if blob is None:
            self.send_json(413, {"ok": False, "error": "Berkas terlalu besar (maksimal 8 MB)."})
            return
        ext = sniff_image_extension(blob)
        if not ext:
            self.send_json(415, {"ok": False, "error": "Hanya gambar JPG, PNG, WEBP, atau GIF."})
            return
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        name = "foto-%d-%s%s" % (int(time.time()), secrets.token_hex(4), ext)
        with open(os.path.join(UPLOAD_DIR, name), "wb") as handle:
            handle.write(blob)
        self.send_json(200, {"ok": True, "url": "assets/uploads/" + name})

    def handle_password(self):
        if not self.require_user():
            return
        data = self.read_json() or {}
        current = str(data.get("current", ""))
        new = str(data.get("next", ""))
        if len(new) < 8:
            self.send_json(400, {"ok": False, "error": "Kata sandi baru minimal 8 karakter."})
            return
        record = load_admin()
        if not verify_password(record.get("password", {}), current):
            self.send_json(403, {"ok": False, "error": "Kata sandi saat ini salah."})
            return
        record["password"] = hash_password(new)
        save_admin(record)
        self.send_json(200, {"ok": True})

    def handle_reset(self):
        if not self.require_user():
            return
        with LOCK:
            if os.path.exists(CONTENT_PATH):
                os.replace(CONTENT_PATH, CONTENT_PATH + ".bak")
        self.send_json(200, {"ok": True})


# ------------------------------------------------------------------ YouTube
YT_DEFAULT_CHANNEL = os.environ.get("YT_CHANNEL", "@wahdahkonawe")
YT_UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)
YT_CACHE = {"at": 0.0, "data": None, "busy": False}
YT_CHANNEL_CACHE = {"at": 0.0, "id": None, "name": None}
YT_TTL = 120  # data dianggap masih segar selama ini (detik)
YT_TIMEOUT = 4  # batas waktu setiap permintaan ke YouTube (detik)
YT_NS = {
    "a": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}


def yt_channel_ref():
    """Ambil handle/URL channel dari konten admin, env, atau bawaan."""
    try:
        raw = (read_content().get("youtube.channel") or "").strip()
    except Exception:
        raw = ""
    raw = raw or YT_DEFAULT_CHANNEL
    found = re.search(r"/channel/(UC[-\w]{22})", raw)
    if found:
        channel_id = found.group(1)
        return "channel/" + channel_id, "https://www.youtube.com/channel/" + channel_id
    found = re.search(r"/@([\w.\-]+)", raw)
    handle = found.group(1) if found else raw.lstrip("@").strip("/")
    return "@" + handle, "https://www.youtube.com/@" + handle


def yt_get(url, timeout=YT_TIMEOUT):
    request = urllib.request.Request(url, headers={"User-Agent": YT_UA, "Accept-Language": "id-ID,id;q=0.9,en;q=0.8"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read().decode("utf-8", "replace")


def yt_channel_id(ref, channel_url):
    now = time.time()
    if YT_CHANNEL_CACHE["id"] and now - YT_CHANNEL_CACHE["at"] < 86400:
        return YT_CHANNEL_CACHE["id"], YT_CHANNEL_CACHE["name"]
    if ref.startswith("channel/"):
        channel_id = ref.split("/", 1)[1]
    else:
        html = yt_get(channel_url)
        found = re.search(r'"externalId":"(UC[-\w]{22})"', html) or re.search(
            r"channel_id=(UC[-\w]{22})", html
        )
        if not found:
            return None, None
        channel_id = found.group(1)
    name = None
    try:
        xml = yt_get("https://www.youtube.com/feeds/videos.xml?channel_id=" + channel_id)
        root = ET.fromstring(xml)
        name = (root.findtext("a:title", default="", namespaces=YT_NS) or "").strip() or None
    except Exception:
        pass
    YT_CHANNEL_CACHE.update({"at": now, "id": channel_id, "name": name})
    return channel_id, name


def yt_videos(channel_id):
    xml = yt_get("https://www.youtube.com/feeds/videos.xml?channel_id=" + channel_id)
    root = ET.fromstring(xml)
    videos = []
    for entry in root.findall("a:entry", YT_NS)[:6]:
        video_id = entry.findtext("yt:videoId", default="", namespaces=YT_NS)
        if not video_id:
            continue
        thumb = entry.find("media:group/media:thumbnail", YT_NS)
        videos.append(
            {
                "id": video_id,
                "title": (entry.findtext("a:title", default="", namespaces=YT_NS) or "").strip(),
                "published": entry.findtext("a:published", default="", namespaces=YT_NS) or "",
                "thumbnail": thumb.get("url") if thumb is not None else "",
            }
        )
    return videos


def yt_live(ref):
    html = yt_get("https://www.youtube.com/%s/live" % ref)
    active = bool(re.search(r'"isLive":true', html)) or bool(re.search(r'"style":"LIVE"', html))
    video_id = None
    if active:
        found = re.search(
            r'<link rel="canonical" href="https://www\.youtube\.com/watch\?v=([-\w]{11})"', html
        ) or re.search(r'"videoId":"([-\w]{11})"', html)
        video_id = found.group(1) if found else None
    return active, video_id


def yt_skeleton(ref, channel_url):
    handle = "@" + ref.split("@", 1)[1] if ref.startswith("@") else None
    return {
        "ok": True,
        "channel": {
            "id": None,
            "name": None,
            "url": channel_url,
            "handle": handle,
        },
        "live": {"active": False, "videoId": None, "url": channel_url + "/live"},
        "videos": [],
        "checkedAt": int(time.time()),
        "stale": False,
    }


def yt_build(ref, channel_url):
    """Ambil data channel YouTube. Tiap tahap berdiri sendiri agar satu
    permintaan yang lambat/gagal tidak membatalkan hasil tahap lain."""
    data = yt_skeleton(ref, channel_url)
    ok = False
    try:
        channel_id, name = yt_channel_id(ref, channel_url)
    except Exception as exc:  # noqa: BLE001
        print("[youtube] gagal mengenali channel:", exc)
    else:
        if channel_id:
            data["channel"]["id"] = channel_id
            data["channel"]["name"] = name
            ok = True
            try:
                data["videos"] = yt_videos(channel_id)
            except Exception as exc:  # noqa: BLE001
                print("[youtube] gagal mengambil video terbaru:", exc)
    try:
        active, video_id = yt_live(ref)
    except Exception as exc:  # noqa: BLE001
        print("[youtube] gagal memeriksa siaran langsung:", exc)
    else:
        data["live"]["active"] = active
        data["live"]["videoId"] = video_id
        ok = True
    return data, ok


def yt_refresh_worker():
    """Perbarui cache di latar belakang; tidak ada permintaan HTTP yang menunggu."""
    data, ok = None, False
    try:
        ref, channel_url = yt_channel_ref()
        data, ok = yt_build(ref, channel_url)
    except Exception as exc:  # noqa: BLE001
        print("[youtube] pembaruan latar belakang gagal:", exc)
    with LOCK:
        if ok and data is not None:
            YT_CACHE["at"] = time.time()
            YT_CACHE["data"] = data
        YT_CACHE["busy"] = False


def yt_refresh_async():
    """Jalankan pembaruan cache sekali saja pada satu waktu."""
    with LOCK:
        if YT_CACHE["busy"]:
            return
        YT_CACHE["busy"] = True
    threading.Thread(target=yt_refresh_worker, name="yt-refresh", daemon=True).start()


def yt_invalidate():
    with LOCK:
        YT_CACHE["data"] = None
        YT_CACHE["at"] = 0.0
        YT_CHANNEL_CACHE.update({"at": 0.0, "id": None, "name": None})


def yt_payload():
    """Selalu dijawab seketika: sajikan cache apa adanya, perbarui di latar."""
    now = time.time()
    with LOCK:
        cached = YT_CACHE["data"]
        cached_at = YT_CACHE["at"]

    if cached is not None:
        fresh = now - cached_at < YT_TTL
        if not fresh:
            yt_refresh_async()
        data = dict(cached)
        data["stale"] = not fresh
        return data

    # Belum ada data sama sekali: mulai pengambilan di latar belakang dan
    # jawab sekarang supaya halaman tidak pernah terasa menggantung.
    ref, channel_url = yt_channel_ref()
    yt_refresh_async()
    data = yt_skeleton(ref, channel_url)
    data["pending"] = True
    data["stale"] = True
    return data


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def server_bind(self):
        # Lewati socket.getfqdn() yang bisa menggantung lama di macOS.
        socketserver.TCPServer.server_bind(self)
        host, port = self.server_address[:2]
        self.server_name = "127.0.0.1"
        self.server_port = port


def main():
    load_admin()
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    yt_refresh_async()  # siapkan data YouTube sebelum pengunjung pertama
    port = int(os.environ.get("WI_PORT", "4173"))
    httpd = Server(("127.0.0.1", port), Handler)
    bound = httpd.server_address[1]
    print("Situs  : http://127.0.0.1:%d/" % bound, flush=True)
    print("Admin  : http://127.0.0.1:%d/login.html" % bound, flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
