# 구조

빌드 단계가 없다. 서버는 `tsx` 로 `.ts` 를 바로 실행하고, 최상위 폴더가 곧 모듈이다(`src/` 없음).

## 모듈

| 폴더 | 맡는 일 |
|---|---|
| `server/` | 조립 — `app.ts`(createApp: 라우터 마운트 · 요청 로그 · 500 처리), `main.ts`(.env 로드 → 시드 → listen), 자체 `.env` 파서, `logs/server.log` 파일 로그 |
| `tasks/` | 할 일 저장(`service.ts`) · 마감일 판정(`due.ts`) · 라우터 |
| `notify/` | 마감 알림 · 기한 지남 · 상태 변경 메일 |
| `comments/` | 댓글 — 함수만 있고 라우터가 없다(HTTP 로 노출되지 않음) |
| `files/` | 첨부파일 — base64 JSON 본문을 받아 `data/uploads/` 에 쓴다. `/api/tasks/:id/files` 로 tasks 라우터와 같은 접두사에 마운트된다 |
| `web/` | Vite 루트. 화면은 `web/src/App.tsx` 한 파일. `/api` 는 3000 으로 프록시한다 |

## 저장소

전부 모듈 수준 메모리 배열이다(tasks · comments · attachments 목록 · mail outbox). 서버를 끄면 사라지고, `main.ts` 가 뜰 때마다 오늘 기준 예시 할 일 6개를 시드한다.

## 서버와 화면이 함께 쓰는 코드

`web/src/App.tsx` 가 `../../tasks/due` 를 직접 import 한다(vite `fs.allow: ['..']`).

- `tasks/due.ts` 에는 Node 전용 API 를 쓰면 안 된다.
- 「기한 지남」 판정을 바꾸면 메일과 화면 표시가 함께 바뀐다.

## 오류 처리

입력 오류는 `tasks/service.ts` 의 `ValidationError` 를 던지고 라우터가 400 `{ error }` 로 바꾼다. 그 밖의 예외는 `app.ts` 의 오류 미들웨어가 500 으로 처리한다.

## 환경 변수

`.env` 는 저장소에 커밋돼 있다(실습용 가짜 메일 계정). 서버 시작 때 한 번만 읽고, 이미 있는 환경 변수는 덮어쓰지 않는다.
