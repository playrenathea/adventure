#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .build
if [ ! -f .build/node_modules/pyodide/pyodide.asm.wasm ]; then
  npm install --prefix .build --no-save --ignore-scripts pyodide@0.27.7
fi
python3 scripts/build.py .build/node_modules/pyodide
