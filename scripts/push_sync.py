#!/usr/bin/env python3
"""Push local files to a GitHub repo as ONE commit, using the PAT.

Uses the registered custom.github-pat connection via the same surrogate
flow as github_pat.py (the token itself is never in this file). Goes
through the Git Data API: blobs -> tree -> commit -> update ref.

Usage:
  python3 push_sync.py --message "commit message" [--repo owner/name]
                       [--branch main] <path> [<path> ...]
Paths are relative to the repo root (this script's parent dir).
Prints a JSON result; exit 0 on success.
"""
import argparse
import base64
import json
import os
import sys
import urllib.error
import urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request  # noqa: E402

API_BASE = "https://api.github.com"
CONNECTION = "custom.github-pat"
ALLOWED_HOSTS = ["api.github.com"]

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")


def call(method, path, body=None):
    url = API_BASE + path
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, CONNECTION, allowed_hosts=ALLOWED_HOSTS)
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=30) as r:
            return r.status, json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        raise RuntimeError(
            f"{method} {path} -> HTTP {e.code}: "
            f"{e.read().decode('utf-8', 'replace')[:500]}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--message", required=True)
    ap.add_argument("--repo", default="rahadhasan666/dark-world-cyber-security")
    ap.add_argument("--branch", default="main")
    ap.add_argument("--delete", action="append", default=[], help="repo path to delete")
    ap.add_argument("files", nargs="*")
    args = ap.parse_args()
    owner, repo = args.repo.split("/", 1)

    _, ref = call("GET", f"/repos/{owner}/{repo}/git/ref/heads/{args.branch}")
    base_commit = ref["object"]["sha"]
    _, commit = call("GET", f"/repos/{owner}/{repo}/git/commits/{base_commit}")
    base_tree = commit["tree"]["sha"]

    tree_items = []
    for rel in args.files:
        with open(os.path.join(ROOT, rel), "rb") as f:
            content = base64.b64encode(f.read()).decode("ascii")
        _, blob = call("POST", f"/repos/{owner}/{repo}/git/blobs",
                       {"content": content, "encoding": "base64"})
        tree_items.append({"path": rel, "mode": "100644",
                           "type": "blob", "sha": blob["sha"]})

    for rel in args.delete:
        tree_items.append({"path": rel, "mode": "100644", "type": "blob", "sha": None})
    _, tree = call("POST", f"/repos/{owner}/{repo}/git/trees",
                   {"base_tree": base_tree, "tree": tree_items})
    _, new_commit = call("POST", f"/repos/{owner}/{repo}/git/commits",
                         {"message": args.message, "tree": tree["sha"],
                          "parents": [base_commit]})
    call("PATCH", f"/repos/{owner}/{repo}/git/refs/heads/{args.branch}",
         {"sha": new_commit["sha"]})
    print(json.dumps({"ok": True, "commit": new_commit["sha"],
                      "base": base_commit, "files": args.files,
                      "message": args.message}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:  # noqa: BLE001 - report as JSON, non-zero exit
        print(json.dumps({"ok": False, "error": str(exc)}))
        sys.exit(1)
