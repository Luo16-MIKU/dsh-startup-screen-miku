#!/bin/sh
# dsh-startup-screen Miku Edition - live loopback preview (macOS / Linux).
# Usage: ./open-preview.sh [--port 4173] [--no-open]
set -e
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
if ! command -v node >/dev/null 2>&1; then
  echo "[x] Node.js 20+ is required to serve the realtime preview." >&2
  exit 1
fi
exec node "$HERE/preview/server.cjs" --open "$@"
