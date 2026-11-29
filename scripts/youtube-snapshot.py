#!/usr/bin/env python3
"""
Membuat assets/youtube.json — snapshot data channel YouTube.

Dipakai oleh situs versi statis (GitHub Pages) yang tidak punya server:
main.js membaca berkas ini ketika /api/youtube tidak tersedia.

    python3 scripts/youtube-snapshot.py

Dijalankan juga oleh GitHub Actions secara berkala.
"""

import json
import os
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "youtube.json")
DEFAULT_HANDLE = "@wahdahkonawe"

UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
)
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015",
      "media": "http://search.yahoo.com/mrss/"}


def get(url, timeout=10):
    request = urllib.request.Request(
        url,
        headers={"User-Agent": UA, "Accept-Language": "id-ID,id;q=0.9,en;q=0.8"},
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read().decode("utf-8", "replace")


def channel_ref():
    handle = DEFAULT_HANDLE
    content_path = os.path.join(ROOT, "content.json")
    if os.path.exists(content_path):
        try:
            with open(content_path, "r", encoding="utf-8") as handle_file:
                raw = (json.load(handle_file).get("youtube.channel") or "").strip()
        except Exception:
            raw = ""
        if raw:
            found = re.search(r"/channel/(UC[-\w]{22})", raw)
            if found:
                return "channel/" + found.group(1), "https://www.youtube.com/channel/" + found.group(1)
            found = re.search(r"/@([\w.\-]+)", raw)
            handle = "@" + (found.group(1) if found else raw.lstrip("@").strip("/"))
    return handle, "https://www.youtube.com/" + handle


def channel_id(ref, url):
    if ref.startswith("channel/"):
        return ref.split("/", 1)[1]
    html = get(url)
    found = re.search(r'"externalId":"(UC[-\w]{22})"', html) or re.search(r"channel_id=(UC[-\w]{22})", html)
    if not found:
        raise RuntimeError("Channel ID tidak ditemukan di halaman channel.")
    return found.group(1)


def feed(channel):
    xml = get("https://www.youtube.com/feeds/videos.xml?channel_id=" + channel)
    root = ET.fromstring(xml)
    name = (root.findtext("a:title", default="", namespaces=NS) or "").strip() or None
    videos = []
    for entry in root.findall("a:entry", NS)[:6]:
        video_id = entry.findtext("yt:videoId", default="", namespaces=NS)
        if not video_id:
            continue
        thumb = entry.find("media:group/media:thumbnail", NS)
        videos.append(
            {
                "id": video_id,
                "title": (entry.findtext("a:title", default="", namespaces=NS) or "").strip(),
                "published": entry.findtext("a:published", default="", namespaces=NS) or "",
                "thumbnail": thumb.get("url") if thumb is not None else "",
            }
        )
    return name, videos


def live(ref):
    html = get("https://www.youtube.com/%s/live" % ref)
    active = bool(re.search(r'"isLive":true', html)) or bool(re.search(r'"style":"LIVE"', html))
    video_id = None
    if active:
        found = re.search(
            r'<link rel="canonical" href="https://www\.youtube\.com/watch\?v=([-\w]{11})"', html
        ) or re.search(r'"videoId":"([-\w]{11})"', html)
        video_id = found.group(1) if found else None
    return active, video_id


def main():
    ref, url = channel_ref()
    cid = channel_id(ref, url)
    name, videos = feed(cid)
    active, video_id = live(ref)

    data = {
        "ok": True,
        "channel": {
            "id": cid,
            "name": name,
            "url": url,
            "handle": ref if ref.startswith("@") else None,
        },
        "live": {"active": active, "videoId": video_id, "url": url + "/live"},
        "videos": videos,
        "checkedAt": int(time.time()),
        "snapshot": True,
        "stale": False,
    }

    # Jangan ubah berkas bila datanya sama, supaya tidak ada commit kosong.
    if os.path.exists(OUT):
        try:
            with open(OUT, "r", encoding="utf-8") as old_file:
                old = json.load(old_file)
            if (
                old.get("channel") == data["channel"]
                and old.get("videos") == data["videos"]
                and old.get("live") == data["live"]
            ):
                data["checkedAt"] = old.get("checkedAt", data["checkedAt"])
        except Exception:
            pass

    tmp = OUT + ".tmp"
    with open(tmp, "w", encoding="utf-8") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    os.replace(tmp, OUT)
    print("youtube.json: %d video, live=%s, channel=%s" % (len(videos), active, cid))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # noqa: BLE001
        print("Gagal membuat snapshot YouTube:", exc, file=sys.stderr)
        sys.exit(1)
