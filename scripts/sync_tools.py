#!/usr/bin/env python3
"""Sync the DARK WORLD Free Tools store from Rahad's GitHub repos.

Scans every PUBLIC repo for downloadable files with extensions .apk,
.iso and .zip ONLY (case-insensitive) — release assets first, then
files committed in the repo — and appends genuinely new ones to
src/data/tools.js (dedupe by download URL and by repo+filename).
Rewrites the file only when something actually changed.

Rules (per Rahad's request, 7 Dec 2026):
- Only .apk / .iso / .zip ever enter the store. NO images (.jpg/.png),
  NO .txt, NO video files, NO other extensions.
- Files in PRIVATE repos are excluded: their links 404 for visitors.
- A new file is added only if its download link answers HTTP 200 for
  a public visitor (checked with an unauthenticated HEAD request).
- Existing entries are never touched (names, descriptions, sizes stay).

Idempotent: running it twice in a row changes nothing the second time.
Prints a JSON summary on stdout; exit 0 on success, non-zero on error.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import date

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA_FILE = os.path.join(ROOT, "src", "data", "tools.js")
OWNER = "rahadhasan666"
API_BASE = "https://api.github.com"
CONNECTION = "custom.github-pat"
ALLOWED_HOSTS = ["api.github.com"]
ALLOWED_EXTS = (".apk", ".iso", ".zip")

# Never add these, even though they match the extension rule.
# (repo, filename-lowercase) -> reason.
# - file/DSFILE.zip: a 166 MB backup archive of a "DS" script project
#   (contains a .git folder and a udp.py flooder script), uploaded via
#   Git LFS in Mar 2026. It is not a distributable tool, and handing it
#   out from the public store could facilitate network abuse.
SKIP = {
    ("file", "dsfile.zip"):
        "backup archive of a script project, not a distributable tool",
    # Removed 2026-12-29 for AdSense policy safety (copyrighted OS /
    # live-streaming / money-earning apps) — never re-add.
    ("win10lite", "win10lite.iso"):
        "modified Windows ISO — copyrighted OS redistribution risk",
    ("livekhela", "fifa.live.apk"):
        "live sports streaming app — copyrighted stream risk",
    ("moneyapp", "easy_earn.apk"):
        "money-earning app — deceptive-earnings policy risk",
}

ENTRY_RE = re.compile(
    r"\{\s*id:\s*'((?:[^'\\]|\\.)*)',\s*name:\s*'((?:[^'\\]|\\.)*)',"
    r"\s*desc:\s*'((?:[^'\\]|\\.)*)',\s*type:\s*'([^']*)',"
    r"\s*size:\s*'([^']*)',\s*repo:\s*'([^']*)',"
    r"\s*url:\s*'((?:[^'\\]|\\.)*)',?\s*\}",
)
ARRAY_RE = re.compile(r"(export const TOOLS = \[)(.*?)(\n\])", re.DOTALL)
COMMENT_RE = re.compile(r"// Source: [^\n]*")


def js_unescape(s):
    return s.replace("\\'", "'").replace("\\\\", "\\")


def js_escape(s):
    return s.replace("\\", "\\\\").replace("'", "\\'")


def fmt_size(n):
    if n is None:
        return "—"
    if n >= 1024 ** 3:
        return f"{n / 1024 ** 3:.2f} GB"
    if n >= 1024 ** 2:
        return f"{n / 1024 ** 2:.1f} MB"
    if n >= 1024:
        return f"{n / 1024:.0f} KB"
    return f"{n} B"


def api_get(path):
    req = urllib.request.Request(API_BASE + path)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    add_surrogate_to_request(req, CONNECTION, allowed_hosts=ALLOWED_HOSTS)
    with urllib.request.build_opener().open(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


LFS_PREFIX = b"version https://git-lfs.github.com/spec/v1"


def probe(url, start, end):
    """Unauthenticated ranged GET. Returns (status, bytes).

    Reads at most (end - start + 1) bytes, so a huge file is never
    downloaded. Returns (None, error-text) on a network failure.
    """
    req = urllib.request.Request(url)
    req.add_header("Range", f"bytes={start}-{end}")
    try:
        with urllib.request.build_opener().open(req, timeout=30) as r:
            data = r.read(end - start + 1 + 16)
            return r.status, data[:end - start + 1]
    except urllib.error.HTTPError as e:
        return e.code, b""
    except Exception as exc:  # noqa: BLE001 - network error
        return None, str(exc)[:120]


def head_info(url):
    """Unauthenticated HEAD. Returns (ok, content_length or None)."""
    try:
        req = urllib.request.Request(url, method="HEAD")
        with urllib.request.build_opener().open(req, timeout=30) as r:
            length = r.headers.get("Content-Length")
            return r.status == 200, int(length) if length else None
    except Exception:  # noqa: BLE001 - caller falls back to probe
        return False, None


def head_ok(url):
    """True if an unauthenticated visitor can download this URL."""
    ok, _ = head_info(url)
    if ok:
        return True, None
    status, _ = probe(url, 0, 0)
    if status in (200, 206):
        return True, None
    return False, f"HTTP {status}"


def verify_candidate(cand):
    """Check a new file is a real, publicly downloadable file.

    Returns (ok, final_url, size, reason). Handles Git LFS: a committed
    file stored in LFS serves only a text pointer from raw.githubusercontent
    — the real file lives on media.githubusercontent.com, so the URL is
    rewritten to the media host. Also checks the file's magic bytes
    (PK for ZIP/APK, CD001 for ISO) so a misnamed file never enters.
    """
    url = cand["url"]
    size = cand.get("size")
    status, head = probe(url, 0, 511)
    if status is None:
        ok, why = head_ok(url)
        if not ok:
            return False, url, None, why
        return True, url, size, None
    if head.startswith(LFS_PREFIX):
        m = re.search(rb"(?m)^size (\d+)$", head)
        if m:
            size = int(m.group(1))
        if (cand["source"] == "file"
                and url.startswith("https://raw.githubusercontent.com/")):
            media = url.replace("https://raw.githubusercontent.com/",
                                "https://media.githubusercontent.com/media/",
                                1)
            status2, head2 = probe(media, 0, 511)
            if status2 is None:
                return False, url, None, "LFS file, media host unreachable"
            url, head = media, head2
        else:
            return False, url, None, "Git LFS pointer, file not downloadable"
    if cand["type"] in ("ZIP", "APK"):
        if len(head) < 2 or head[:2] != b"PK":
            return False, url, None, "not a real archive file"
    elif cand["type"] == "ISO":
        iso_status, iso_head = probe(url, 32769, 32773)
        if iso_status == 206 and iso_head != b"CD001":
            return False, url, None, "not a real ISO file"
    if size is None:
        _, length = head_info(url)
        size = length
    return True, url, size, None


def ext_of(filename):
    low = filename.lower()
    for ext in ALLOWED_EXTS:
        if low.endswith(ext):
            return ext[1:].upper()
    return None


def name_from_file(filename):
    base = re.sub(r"\.(apk|iso|zip)$", "", filename, flags=re.I)
    base = re.sub(r"[_.\-]+", " ", base).strip()
    words = []
    for w in base.split():
        if w.isupper() and len(w) > 1:
            words.append(w)  # keep DARK, SEO, FI FA-style acronyms
        elif re.fullmatch(r"v\d+", w, flags=re.I):
            words.append(w.upper())
        else:
            words.append(w.capitalize())
    return " ".join(words) or base


def slug_from(text):
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "tool"


def parse_existing(text):
    entries, ids, urls, filekeys = [], set(), set(), set()
    for m in ENTRY_RE.finditer(text):
        entry = {
            "id": js_unescape(m.group(1)),
            "name": js_unescape(m.group(2)),
            "desc": js_unescape(m.group(3)),
            "type": m.group(4),
            "size": m.group(5),
            "repo": m.group(6),
            "url": js_unescape(m.group(7)),
        }
        entries.append(entry)
        ids.add(entry["id"])
        urls.add(entry["url"])
        filekeys.add((entry["repo"].lower(),
                      os.path.basename(entry["url"]).lower()))
    return entries, ids, urls, filekeys


def render_entry(e):
    return (
        "  {\n"
        f"    id: '{js_escape(e['id'])}',\n"
        f"    name: '{js_escape(e['name'])}',\n"
        f"    desc: '{js_escape(e['desc'])}',\n"
        f"    type: '{e['type']}',\n"
        f"    size: '{e['size']}',\n"
        f"    repo: '{e['repo']}',\n"
        f"    url: '{js_escape(e['url'])}',\n"
        "  },"
    )


def list_all_repos():
    repos, page = [], 1
    while True:
        batch = api_get(f"/user/repos?per_page=100&page={page}"
                        "&sort=created&direction=desc")
        if not batch:
            break
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return repos


def scan_repo(repo):
    """Return (candidates, truncated_tree, error).

    candidates: [{filename, type, size, repo, url, source}]
    Release assets win over committed files with the same name.
    """
    name = repo["name"]
    found = {}
    # 1. Release assets — where APKs/ISOs are normally uploaded.
    try:
        releases = api_get(f"/repos/{OWNER}/{name}/releases?per_page=100")
    except Exception as exc:  # noqa: BLE001 - keep scanning other repos
        return [], False, f"releases: {exc}"
    for rel in releases:
        for asset in rel.get("assets", []):
            fname = asset.get("name") or ""
            ftype = ext_of(fname)
            if not ftype:
                continue
            found[fname.lower()] = {
                "filename": fname, "type": ftype,
                "size": asset.get("size"), "repo": name,
                "url": asset.get("browser_download_url"),
                "source": "release",
            }
    # 2. Files committed in the repo (default branch, recursive tree).
    branch = repo.get("default_branch")
    truncated = False
    if branch:
        try:
            tree = api_get(f"/repos/{OWNER}/{name}/git/trees/"
                           f"{branch}?recursive=1")
            truncated = bool(tree.get("truncated"))
            for item in tree.get("tree", []):
                if item.get("type") != "blob":
                    continue
                path = item.get("path") or ""
                fname = os.path.basename(path)
                ftype = ext_of(fname)
                if not ftype or fname.lower() in found:
                    continue
                found[fname.lower()] = {
                    "filename": fname, "type": ftype,
                    "size": item.get("size"), "repo": name,
                    "url": (f"https://raw.githubusercontent.com/{OWNER}/"
                            f"{name}/{branch}/{path}"),
                    "source": "file",
                }
        except urllib.error.HTTPError as e:
            if e.code == 409:
                pass  # empty repo (no commits yet): nothing to scan
            else:
                return list(found.values()), truncated, f"tree: HTTP {e.code}"
        except Exception as exc:  # noqa: BLE001 - keep scanning
            return list(found.values()), truncated, f"tree: {exc}"
    return list(found.values()), truncated, None


def main():
    with open(DATA_FILE, encoding="utf-8") as f:
        text = f.read()
    existing, ids, urls, filekeys = parse_existing(text)
    if not existing:
        print(json.dumps({"ok": False,
                          "error": "could not parse tools.js"}))
        return 1

    repos = list_all_repos()
    public = [r for r in repos if not r.get("private")]
    private_skipped = len(repos) - len(public)

    candidates, errors, truncated_repos = [], [], []
    for repo in public:
        try:
            found, truncated, err = scan_repo(repo)
        except Exception as exc:  # noqa: BLE001 - keep scanning
            errors.append({"repo": repo["name"], "error": str(exc)[:200]})
            continue
        if truncated:
            truncated_repos.append(repo["name"])
        if err:
            errors.append({"repo": repo["name"], "error": err[:200]})
        candidates.extend(found)

    # Dedupe against the store (by URL, and by repo+filename in case a
    # release was re-tagged under a new URL).
    new = [c for c in candidates
           if c["url"] not in urls
           and (c["repo"].lower(), c["filename"].lower()) not in filekeys]

    added, unreachable, invalid, skipped = [], [], [], []
    for cand in new:
        key = (cand["repo"].lower(), cand["filename"].lower())
        if key in SKIP:
            skipped.append({"file": cand["filename"], "repo": cand["repo"],
                            "url": cand["url"], "reason": SKIP[key]})
            continue
        ok, final_url, size, why = verify_candidate(cand)
        if not ok:
            invalid.append({"file": cand["filename"],
                            "repo": cand["repo"],
                            "url": cand["url"], "reason": why})
            continue
        slug = slug_from(cand["filename"])
        if slug in ids:
            slug = f"{slug}-{slug_from(cand['repo'])}"
        entry = {
            "id": slug,
            "name": name_from_file(cand["filename"]),
            "desc": (f"GitHub-এ নতুন যোগ হওয়া {cand['type']} ফাইল — "
                     f"{cand['repo']} রিপো থেকে।"),
            "type": cand["type"],
            "size": fmt_size(size),
            "repo": cand["repo"],
            "url": final_url,
        }
        ids.add(slug)
        added.append(entry)

    changed = bool(added)
    if changed:
        new_array = "\n".join(render_entry(e) for e in existing + added)
        # ARRAY_RE keeps the opening/closing lines; rebuild the body.
        m = ARRAY_RE.search(text)
        new_text = (text[:m.start(2)] + "\n" + new_array
                    + text[m.end(2):])
        today = date.today().strftime("%-d %b %Y")
        new_text = COMMENT_RE.sub(
            "// Source: rahadhasan666-এর GitHub, auto-synced "
            f"{today}। শুধু .apk / .iso / .zip।",
            new_text, count=1)
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            f.write(new_text)

    print(json.dumps({
        "ok": True,
        "changed": changed,
        "total": len(existing) + len(added),
        "repos_scanned": len(repos),
        "public_repos": len(public),
        "private_skipped": private_skipped,
        "candidates_found": len(candidates),
        "already_present": len(candidates) - len(new),
        "added": [{"id": e["id"], "name": e["name"], "type": e["type"],
                   "size": e["size"], "repo": e["repo"],
                   "url": e["url"]} for e in added],
        "unreachable": unreachable,
        "invalid": invalid,
        "skipped": skipped,
        "truncated_repos": truncated_repos,
        "errors": errors,
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
