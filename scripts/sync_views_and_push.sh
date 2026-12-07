#!/bin/bash
# Hourly DARK WORLD live view-count sync: scrape fresh view/like counts
# from YouTube watch pages (no API key), merge into src/data/videos.js,
# and push to main ONLY when a count actually changed.
# Logs to scripts/views_sync.log. Safe to run repeatedly (idempotent).
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="$ROOT/scripts/views_sync.log"
cd "$ROOT" || exit 1

echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] views sync start" >> "$LOG"
OUT=$(python3 scripts/sync_views.py 2>&1)
echo "$OUT" >> "$LOG"
CHANGED=$(echo "$OUT" | python3 -c "import json,sys; print(json.load(sys.stdin).get('changed', False))" 2>/dev/null || echo False)
OK=$(echo "$OUT" | python3 -c "import json,sys; print(json.load(sys.stdin).get('ok', False))" 2>/dev/null || echo False)
if [ "$OK" != "True" ]; then
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] views sync FAILED, nothing pushed" >> "$LOG"
  exit 1
fi
if [ "$CHANGED" != "True" ]; then
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] no changes, nothing to push" >> "$LOG"
  exit 0
fi
echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] changes found, pushing" >> "$LOG"
PUSH=$(python3 scripts/push_sync.py --message "Auto-sync live YouTube view counts" src/data/videos.js 2>&1)
echo "$PUSH" >> "$LOG"
echo "$PUSH" | python3 -c "import json,sys; sys.exit(0 if json.load(sys.stdin).get('ok') else 1)" 2>/dev/null
