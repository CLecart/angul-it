#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

# Ensure dist exists
DIST_DIR="$ROOT_DIR/dist/angul-it-frontend"
# If index.html is nested under a 'browser' folder (Angular output with server-side files),
# prefer serving that folder so http-server serves the application index instead of a directory listing.
if [ -f "$DIST_DIR/browser/index.html" ]; then
  DIST_DIR="$DIST_DIR/browser"
fi
if [ ! -d "$DIST_DIR" ]; then
  echo "dist not found; building first"
  npm run build --silent
fi

# create reports dir
mkdir -p reports

# Start a static server in background
PORT=8080
npx http-server "$DIST_DIR" -p $PORT > /dev/null 2>&1 &
SERVER_PID=$!
echo "Started http-server (pid=$SERVER_PID) serving $DIST_DIR"

# give it a moment
sleep 1

node tools/axe-dist.js "http://localhost:$PORT"
EXIT_CODE=$?

# cleanup
kill "$SERVER_PID" 2>/dev/null || true
wait "$SERVER_PID" 2>/dev/null || true

if [ "$EXIT_CODE" -ne 0 ]; then
  echo "axe scan failed with exit code $EXIT_CODE"
  exit $EXIT_CODE
fi

echo "axe scan passed"
exit 0
