#!/usr/bin/env bash
# Stop the Angular dev server started with `npm start` / `ng serve`.
# Usage: ./stop-dev.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
echo "Stopping dev server in $ROOT_DIR"

# Prefer PID file if present
PID_FILE="$ROOT_DIR/.ngserve.pid"
if [ -f "$PID_FILE" ]; then
  PID=$(cat "$PID_FILE" 2>/dev/null || true)
  if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
    echo "Killing process $PID from $PID_FILE"
    kill "$PID" || true
    rm -f "$PID_FILE"
    echo "Stopped (pid $PID)."
    exit 0
  else
    echo "PID file exists but process not running. Removing PID file."
    rm -f "$PID_FILE"
  fi
fi

# Fallback: best-effort kill by command name
echo "No pid file. Attempting to kill any 'ng serve' or 'node' process started for the dev server."
# Additionally, try to locate any 'ng serve' processes whose working directory is this project
for P in $(pgrep -f "ng serve" || true); do
  # Resolve the cwd for the process; if it matches our root, kill it
  if [ -d "/proc/$P" ]; then
    PROC_CWD=$(readlink -f "/proc/$P/cwd" 2>/dev/null || true)
    if [ "$PROC_CWD" = "$ROOT_DIR" ]; then
      echo "Killing ng serve process $P running in $PROC_CWD"
      kill "$P" || true
    fi
  fi
done

# As a last resort, kill by command name (broader) so stale servers elsewhere may be stopped.
pkill -f "ng serve" || true
pkill -f "@angular/cli" || true

echo "Done. If the server is still running, check 'ps aux | grep ng' and kill manually."
