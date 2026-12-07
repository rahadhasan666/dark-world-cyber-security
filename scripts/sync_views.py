#!/usr/bin/env python3
"""Hourly refresh of live YouTube view/like counts for the DARK WORLD site.

Fetches each video's YouTube watch page with a browser User-Agent
(no API key needed) and reads the viewCount / likeCount embedded in the
page. Also refreshes CHANNEL subscribers / totalViews from the channel
About page, which carries the real channel totals.

Why NOT the sum of the long videos for totalViews: the sum (~4,500)
is far below the channel total (~11,000) because Shorts carry most of
the views. sync_videos.py documents the same rule.

Rules:
- 22 videos = 22 requests per run, sequential, ~1.5 s apart (polite).
- A failed fetch or unparsable count keeps the OLD count and logs a
  warning; the run never blanks a count and never breaks the build.
- If every fetch fails (consent page, 429, empty), exit 1 with no
  file change so the cron wrapper logs the failure.
- Rewrites src/data/videos.js ONLY when at least one count actually
  changed (plus the VIEWS_UPDATED timestamp, which moves with changes).

Idempotent: running it twice in a row changes nothing the second time.
Prints a JSON summary on stdout; exit 0 on success, 1 on total failure.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA_FILE = os.path.join(ROOT, "src", "data", "videos.js")
CHANNEL_ABOUT_URL = "https://www.youtube.com/@darkworld45/about"

UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
DELAY = 1.5

VIEW_RE = re.compile(r'"viewCount":"(\d+)"')
LIKE_RE = re.compile(r'"likeCount":"(\d+)"')
SUBS_RE = re.compile(r'"subscriberCountText":"([\d,]+) subscribers"')
TOTAL_RE = re.compile(r'"viewCountText":"([\d,]+) views"')

ENTRY_RE = re.compile(
    r"\{\s*id:\s*'((?:[^'\\]|\\.)*)',\s*title:\s*'((?:[^'\\]|\\.)*)',"
    r"\s*date:\s*'([^']*)',\s*views:\s*(\d+),\s*likes:\s*(\d+),"
    r"\s*duration:\s*'([^']*)'\s*\}",
)
ARRAY_RE = re.compile(r"(export const VIDEOS = \[)(.*?)(\n\])", re.DOTALL)
CHANNEL_SUBS_RE = re.compile(r"(subscribers:\s*)(\d+)")
CHANNEL_VIEWS_RE = re.compile(r"(totalViews:\s*)(\d+)")
UPDATED_RE = re.compile(r"export const VIEWS_UPDATED = '[^']*'")


def js_unescape(s):
    return s.replace("\\'", "'").replace("\\\\", "\\")


def js_escape(s):
    return s.replace("\\", "\\\\").replace("'", "\\'")


def fetch_html(url):
    """Watch/About page HTML, or None on any failure (incl. consent)."""
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            if r.status != 200:
                return None
            html = r.read().decode("utf-8", "replace")
    except (urllib.error.URLError, urllib.error.HTTPError,
            TimeoutError, OSError):
        return None
    if "consent.youtube.com" in html or len(html) < 50000:
        return None
    return html


def fetch_video_counts(video_id):
    """(views, likes) from the watch page, or (None, None) on failure."""
    html = fetch_html(f"https://www.youtube.com/watch?v={video_id}")
    if html is None:
        return None, None
    vm = VIEW_RE.search(html)
    lm = LIKE_RE.search(html)
    views = int(vm.group(1)) if vm else None
    likes = int(lm.group(1)) if lm else None
    return views, likes


def fetch_channel_stats():
    """(subscribers, total_views) from the About page, or (None, None)."""
    html = fetch_html(CHANNEL_ABOUT_URL)
    if html is None:
        return None, None
    sm = SUBS_RE.search(html)
    tm = TOTAL_RE.search(html)
    subs = int(sm.group(1).replace(",", "")) if sm else None
    total = int(tm.group(1).replace(",", "")) if tm else None
    return subs, total


def parse_existing(text):
    entries = {}
    order = []
    for m in ENTRY_RE.finditer(text):
        vid = js_unescape(m.group(1))
        entries[vid] = {
            "id": vid,
            "title": js_unescape(m.group(2)),
            "date": m.group(3),
            "views": int(m.group(4)),
            "likes": int(m.group(5)),
            "duration": m.group(6),
        }
        order.append(vid)
    return entries, order


def render_entry(e):
    return ("  { id: '%s', title: '%s', date: '%s', views: %d, "
            "likes: %d, duration: '%s' },"
            % (js_escape(e["id"]), js_escape(e["title"]), e["date"],
               e["views"], e["likes"], e["duration"]))


def main():
    with open(DATA_FILE, encoding="utf-8") as f:
        text = f.read()
    existing, order = parse_existing(text)
    if not existing:
        print(json.dumps({"ok": False,
                          "error": "could not parse videos.js"}))
        return 1

    updated, failed = [], []
    fetched_ok = 0
    for vid in order:
        views, likes = fetch_video_counts(vid)
        if views is None and likes is None:
            failed.append(vid)
            print(f"warn: fetch failed for {vid}, keeping old counts",
                  file=sys.stderr)
        else:
            fetched_ok += 1
        old = existing[vid]
        # A scraped 0 views for a video that already has views is a
        # parse artefact, not a real count — never let it zero a video.
        if views is not None and not (views == 0 and old["views"] > 0):
            if views != old["views"]:
                updated.append({"id": vid, "field": "views",
                                "old": old["views"], "new": views})
                old["views"] = views
        if likes is not None and likes != old["likes"]:
            updated.append({"id": vid, "field": "likes",
                            "old": old["likes"], "new": likes})
            old["likes"] = likes
        time.sleep(DELAY)

    subs, total = fetch_channel_stats()
    channel_changed = {}
    if subs is not None:
        m = CHANNEL_SUBS_RE.search(text)
        if m and int(m.group(2)) != subs:
            channel_changed["subscribers"] = subs
    if total is not None:
        m = CHANNEL_VIEWS_RE.search(text)
        if m and int(m.group(2)) != total:
            channel_changed["totalViews"] = total

    if fetched_ok == 0 and subs is None and total is None:
        print(json.dumps({"ok": False, "changed": False,
                          "error": "all YouTube fetches failed",
                          "failed": failed}))
        return 1

    changed = bool(updated) or bool(channel_changed)
    if not changed:
        print(json.dumps({
            "ok": True, "changed": False, "total": len(order),
            "fetched": fetched_ok, "failed": failed,
            "updated": [], "channel": {"subscribers": subs,
                                       "totalViews": total},
        }))
        return 0

    new_array = "\n".join(render_entry(existing[v]) for v in order)
    new_text = ARRAY_RE.sub(
        lambda m: m.group(1) + "\n" + new_array + m.group(3), text, count=1)
    if "subscribers" in channel_changed:
        new_text = CHANNEL_SUBS_RE.sub(
            r"\g<1>%d" % channel_changed["subscribers"], new_text, count=1)
    if "totalViews" in channel_changed:
        new_text = CHANNEL_VIEWS_RE.sub(
            r"\g<1>%d" % channel_changed["totalViews"], new_text, count=1)
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if UPDATED_RE.search(new_text):
        new_text = UPDATED_RE.sub(
            f"export const VIEWS_UPDATED = '{stamp}'", new_text, count=1)
    else:
        new_text = new_text.replace(
            "export const VIDEOS = [",
            f"export const VIEWS_UPDATED = '{stamp}'\n\n"
            "export const VIDEOS = [", 1)

    with open(DATA_FILE, "w", encoding="utf-8") as f:
        f.write(new_text)

    print(json.dumps({
        "ok": True, "changed": True, "total": len(order),
        "fetched": fetched_ok, "failed": failed,
        "updated": updated, "channel": channel_changed,
        "views_updated": stamp,
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
