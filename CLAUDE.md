# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

사내 「할 일 게시판」 — 클로드 코드 기반 개발 자동화 실습 저장소. Express 5 API + React 19(Vite) 화면, TypeScript ESM.

## 명령

```bash
npm run dev          # API(3000) + 화면(5173) 동시 실행
npm run dev:server   # API 만
npm run dev:web      # 화면만
npm test             # tests/ 폴더만 실행
npm run typecheck    # 유일한 정적 검사 (린터 없음)
npm run build:web    # web/dist 로 빌드

npx vitest run tests/due.test.ts            # 테스트 파일 1개 (tests/ 밖의 파일도 경로로 실행)
npx vitest run tests/due.test.ts -t '어제'   # 이름으로 테스트 1개
```

## 항상 지킬 규칙

- 코드 주석 · 테스트 이름 · 오류 메시지 · 커밋 메시지는 한국어로 쓴다.
- 마감일은 `'YYYY-MM-DD'` 문자열로 저장하고, 판정은 로컬 시간대 기준이다.
- 상태는 `todo` · `doing` · `done` 3개뿐이다.
- 문서와 코드가 다르면 조용히 한쪽에 맞추지 말고 어느 쪽이 맞는지 먼저 확인한다.

## 상세 문서

- 구조 — 모듈, 메모리 저장소, 서버·화면 공용 코드, 오류 처리, 환경 변수: @docs/architecture.md
- 테스트 작성 규칙: @docs/testing.md
- 알림 메일 — outbox, 수동 실행, 끄는 법: @docs/notify.md
- 문서와 코드가 어긋나는 곳: @docs/doc-code-gaps.md
