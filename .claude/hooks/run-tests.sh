#!/usr/bin/env bash
# 테스트 실행 훅 (PostToolUse · Edit|Write) — 앱 코드나 tests/ 를 고쳤을 때만 npm test 를 돌린다.
#
#   대상: server/ · tasks/ · notify/ · comments/ · files/ · web/src/ · tests/ 아래의 .ts · .tsx
#   그 밖의 파일(문서 · 설정 · 훅 등)을 고쳤으면 아무것도 하지 않고 exit 0
#   테스트가 실패하면 결과를 stderr 에 쓰고 exit 2 — Claude 가 실패 내용을 받아 이어서 고친다
#
# 직접 실행해 보기:
#   echo '{"tool_input":{"file_path":"tasks/due.ts"}}' | bash .claude/hooks/run-tests.sh; echo $?
set -u

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${CLAUDE_PROJECT_DIR:-$(git -C "$HERE" rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$ROOT" || exit 0

# stdin 으로 들어오는 훅 입력(JSON)에서 고친 파일 경로를 꺼낸다
file_path="$(jq -r '.tool_input.file_path // empty' 2>/dev/null)"
[ -n "$file_path" ] || exit 0

# 저장소 기준 상대 경로로 바꾼다
rel="${file_path#"$ROOT"/}"

case "$rel" in
  server/*|tasks/*|notify/*|comments/*|files/*|web/src/*|tests/*) ;;
  *) exit 0 ;;
esac
case "$rel" in
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac

if ! output="$(npm test 2>&1)"; then
  {
    echo "테스트 실패 — $rel 을 고친 뒤 npm test 가 통과하지 않습니다."
    printf '%s\n' "$output" | tail -n 60
  } >&2
  exit 2
fi

exit 0
