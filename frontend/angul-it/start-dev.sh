#!/usr/bin/env bash
# Start the Angular dev server in background and write the PID to .ngserve.pid
# Usage: ./start-dev.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

LOG_DIR="$ROOT_DIR/logs"
mkdir -p "$LOG_DIR"
OUT_LOG="$LOG_DIR/dev-server.out.log"
ERR_LOG="$LOG_DIR/dev-server.err.log"
PID_FILE="$ROOT_DIR/.ngserve.pid"

# If a server is already running via PID file, refuse to start twice
if [ -f "$PID_FILE" ]; then
  EXISTING_PID=$(cat "$PID_FILE" 2>/dev/null || true)
  if [ -n "$EXISTING_PID" ] && kill -0 "$EXISTING_PID" 2>/dev/null; then
    echo "Dev server already running with pid $EXISTING_PID (see $PID_FILE). Use ./stop-dev.sh to stop it." >&2
    exit 1
  else
    echo "Stale PID file found. Removing."
    rm -f "$PID_FILE"
  fi
fi

# Start dev server in background, redirect stdout/stderr to logs, and record PID.
# We use npm run start --silent to follow project's npm script. If you prefer 'ng serve', edit this file.

echo "Starting Angular dev server in $ROOT_DIR"
# Start in a sub-shell so we can detach and capture PID
( npm run start --silent >"$OUT_LOG" 2>"$ERR_LOG" & echo $! >"$PID_FILE" ) &

# Give the server a few moments to start and write its PID
sleep 1

if [ -f "$PID_FILE" ]; then
  NEWPID=$(cat "$PID_FILE" 2>/dev/null || true)
  if [ -n "$NEWPID" ] && kill -0 "$NEWPID" 2>/dev/null; then
    echo "Dev server started (pid $NEWPID). Logs: $OUT_LOG, $ERR_LOG"
    exit 0
  fi
fi

# Fallback: try to discover background ng process
PGREP_PID=$(pgrep -f "ng serve" | head -n1 || true)
if [ -n "$PGREP_PID" ]; then
  echo "$PGREP_PID" >"$PID_FILE"
  echo "Dev server started (discovered pid $PGREP_PID). Logs: $OUT_LOG, $ERR_LOG"
  exit 0
fi

echo "Failed to start dev server; check logs: $OUT_LOG and $ERR_LOG" >&2
exit 2
