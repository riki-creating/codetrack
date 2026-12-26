#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist/server dist/.openai
node scripts/pack.mjs
if [[ -f .openai/hosting.json ]]; then
  cp .openai/hosting.json dist/.openai/hosting.json
else
  echo "{}" > dist/.openai/hosting.json
fi
