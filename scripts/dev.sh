#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
cd "$ROOT_DIR"

cleanup() {
  trap - INT TERM EXIT
  kill "${BACKEND_PID:-0}" "${FRONTEND_PID:-0}" 2>/dev/null || true
}

trap cleanup INT TERM EXIT

npm --prefix backend run dev &
BACKEND_PID=$!

npm --prefix frontend run dev &
FRONTEND_PID=$!

printf '%s\n' \
  "npm run dev starts the frontend and backend only." \
  "For live AI drafts, start ai-service separately on http://localhost:8000."

wait "$BACKEND_PID" "$FRONTEND_PID"
