#!/usr/bin/env bash
# 외부 의존성 · 라이선스 · 취약점 — npm audit --json 과 node_modules 의 package.json 을 읽는다.
# 사용: bash .claude/skills/arch-map/scripts/deps-audit.sh   (npm install 을 먼저 해 둔다)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(git -C "$HERE" rev-parse --show-toplevel)"
if ! command -v node >/dev/null 2>&1 && [ -s "$HOME/.nvm/nvm.sh" ]; then
  export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" >/dev/null
fi
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
( cd "$ROOT" && npm audit --json >"$TMP" 2>/dev/null )
node "$HERE/deps-audit.mjs" "$ROOT" "$TMP"
