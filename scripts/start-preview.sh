#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/build.sh
if [ -f .build/preview.pid ] && kill -0 "$(cat .build/preview.pid)" 2>/dev/null; then
  echo "Preview already running on port 8765"
else
  nohup python3 -m http.server 8765 --bind 0.0.0.0 --directory dist >.build/preview.log 2>&1 </dev/null &
  echo $! > .build/preview.pid
fi
echo "Adventure playtest: http://localhost:8765"
if [ -n "${CODESPACE_NAME:-}" ] && [ -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]; then
  echo "Private URL: https://${CODESPACE_NAME}-8765.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
fi
