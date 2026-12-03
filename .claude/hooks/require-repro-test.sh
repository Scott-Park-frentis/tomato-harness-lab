#!/usr/bin/env bash
# 재현 테스트 강제 훅 (Stop) — 앱 코드만 고치고 테스트는 안 고쳤으면 종료를 막는다.
#
#   기준: start-4 태그 이후 바뀐 파일 = 커밋된 변경 + 커밋하지 않은 변경 + 새 파일(untracked)
#   판정: 그중에 앱 코드(tasks/ · notify/)가 있고 tests/ 가 하나도 없다
#         →  「재현 테스트를 먼저 추가」를 stderr 에 쓰고 exit 2
#   그 밖에는 exit 0 — 앱 코드를 안 고쳤다 · tests/ 도 함께 바뀌었다 · start-4 태그가 없다
#   입력(stdin JSON)의 stop_hook_active 가 true 면 — 이 훅 때문에 이미 한 번 이어진 응답이면 — 다시 막지 않는다.
#
# 직접 실행해 보기:
#   echo '{}' | bash .claude/hooks/require-repro-test.sh; echo $?
set -u

BASE="start-4"

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${CLAUDE_PROJECT_DIR:-$(git -C "$HERE" rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$ROOT" || exit 0

INPUT="$(cat 2>/dev/null || true)"
if printf '%s' "$INPUT" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null 2>&1 || exit 0

# 한글 경로가 \354\226… 로 바뀌지 않게 core.quotePath 를 끈다
CHANGED="$(
  {
    git -c core.quotePath=false diff --name-only "$BASE" 2>/dev/null          # 커밋 + 미커밋(추적 파일)
    git -c core.quotePath=false ls-files --others --exclude-standard 2>/dev/null  # 새 파일
  } | sort -u
)"

APP="$(printf '%s\n' "$CHANGED" | grep -E '^(tasks|notify)/' || true)"
[ -n "$APP" ] || exit 0

if printf '%s\n' "$CHANGED" | grep -Eq '^tests/'; then
  exit 0
fi

{
  echo "재현 테스트를 먼저 추가"
  echo "$BASE 이후 앱 코드는 바뀌었는데 tests/ 는 그대로입니다:"
  printf '%s\n' "$APP" | sed 's/^/  /'
  echo "버그를 재현하는 테스트를 tests/ 에 쓰고 실패를 확인한 뒤에 수정하세요."
} >&2
exit 2
