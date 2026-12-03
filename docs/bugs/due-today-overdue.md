---
문서명: 버그 분석 기록
문서ID: BUG-due-today-overdue
단계: 구축
방법론: 객체지향(CBD)
버전: 0.1
작성일: 2026-12-03
작성자: 강사
근거 문서: docs/analysis/요구사항추적표.md, docs/architecture/, docs/templates/버그분석기록.md
---

# 버그 분석 기록 — 오늘 마감인 할 일이 목록에서 「기한 지남」에 뜬다

## 1. 증상

| 항목 | 내용 |
|---|---|
| 보고 내용 | 「오늘 마감인 할 일이 목록에서 「기한 지남」에 떠.」 |
| 처음 확인한 곳 | `npx tsx -e` 로 `tasks/due.ts` 의 `isOverdue('2026-12-07', now)` 를 1회 호출 — `now` 가 2026-12-07 00:00 이면 `false`, 09:00 이면 `true`. 화면에서는 `web/src/App.tsx:74` 의 「기한 지남」 배지 |
| 기대 동작 | 마감일 당일에는 하루 종일 「기한 지남」이 아니다. 마감일 다음 날 0시부터 「기한 지남」이다(`tasks/due.ts:26` 주석 「마감일 다음 날부터 「기한 지남」」) |

## 2. 영향 범위

| 요구사항ID | 기능ID | 코드 위치 | 영향 | 근거 |
|---|---|---|---|---|
| REQ-F-011 | FN-002 · FN-004 | `tasks/due.ts:27` `isOverdue` (판정 본체) | 마감일 당일 00:00:00.000 에만 `false`, 그 뒤로는 하루 종일 `true` 를 돌려준다 | 추적표 REQ-F-011 행(`tasks/due.ts:27`), `docs/architecture/modules/tasks.md` 「맡는 일」, `tasks/due.ts:28` |
| REQ-F-011 | FN-004 | `web/src/App.tsx:74` 목록 화면 배지 (`now` 는 `App.tsx:56` 의 `new Date()`) | 오늘 마감인 미완료 할 일에 「기한 지남」 배지가 뜬다. 같은 줄에 `D-day` 가 함께 표시된다(`App.tsx:72`) — 보고된 증상 | 추적표 REQ-F-011 행(`web/src/App.tsx:74`), `docs/architecture.md` 「서버와 화면이 함께 쓰는 코드」, `docs/architecture/modules/tasks.md` 규칙, `web/src/App.tsx:3`. `docs/architecture/graph.txt` 는 `web/` 을 모듈로 보지 않아 이 의존이 없다(`overview.md:34`) |
| REQ-F-012 | FN-013 | `notify/index.ts:34` `buildOverdueNotices` (호출은 `:37`) | 오늘 마감인 미완료 할 일에 `[기한 지남] …` 메일이 만들어진다 | 추적표 REQ-F-012 행(`notify/index.ts:34`), `docs/architecture/modules/notify.md` 규칙, `docs/architecture/graph.txt` 「notify → tasks  notify/index.ts:1」 |
| REQ-F-012 | FN-012 · FN-013 | `notify/index.ts:46` `runDailyNotify` (`:49` 에서 위 함수 호출) | 마감 당일에 돌리면 같은 할 일에 `[마감 알림]` 과 `[기한 지남]` 2통이 outbox 에 쌓인다 | 추적표 REQ-F-012 행(`notify/index.ts:46`), `notify/index.ts:18` · `:49` |
| REQ-F-012 | FN-013 | `notify/routes.ts:19` `POST /api/notify/run` (`now` 는 서버 현재 시각, 요청으로 넣을 수 없음) | 마감 당일 0시 이후에 부르면 `[기한 지남]` 메일이 실제로 나간다(outbox) | 추적표 REQ-F-012 행(`notify/routes.ts:19`), `docs/notify.md`, `notify/routes.ts:20` |
| 추적표 2절에 행 없음 (3절 T-05 가 REQ-F-012 로 연결) | 없음 (T-05 · Q-22 미결) | `notify/routes.ts:8` `GET /api/notify/preview` (`now` 는 항상 그날 09:00, `:10`) | `date` 가 마감일과 같으면 그 할 일이 항상 `overdue` 에 들어간다 | 추적표 T-05 행, `docs/architecture/mismatch.md:17`, `notify/routes.ts:9-10` · `:14` |
| REQ-F-011 · REQ-F-012 | FN-004 · FN-012 | `web/src/App.tsx:72` D-day 표시, `notify/index.ts:15` `shouldRemind` · `:22` `buildDueReminders` | 영향 없음 — 같은 파일의 `daysUntilDue` 를 쓰고 `isOverdue` 는 쓰지 않는다. `daysUntilDue` 는 `now` 를 로컬 날짜 0시로 내린 뒤 뺀다 | `tasks/due.ts:21-24`, 커밋 `126c30c` diff 는 `isOverdue` 1줄만 바꿨다 |
| 없음 | 없음 | `server/seed.ts:10` 시드 | 판정은 하지 않지만 오늘 마감 할 일 1건을 만들어, `npm run dev` 로 띄우면 그 할 일이 늘 증상 대상이 된다 | 미확인 — debugger 보고만 옮겼고 직접 실행해 보지 않았다 |

- `isOverdue` 를 부르는 곳은 `web/src/App.tsx:74` 와 `notify/index.ts:37` 2곳뿐이다(저장소 전체 grep 으로 확인). 나머지 행은 그 2곳에 닿는 진입점이다.
- 스케줄러는 없다(`docs/notify.md`). 일일 알림의 진입점은 `run` 과 `preview` 2개다.
- 문서와 코드가 다른 곳(한쪽에 맞추지 않았다 — 어느 쪽이 맞는지 확인 필요):
  - `docs/architecture/mismatch.md:49` 는 FN-004 · FN-013 처리 규칙이 「코드와 같다」고 적었는데, 지금 코드는 마감 당일을 기한 지남으로 본다. `mismatch.md` 의 마지막 커밋(2026-12-03 21:15)은 `126c30c`(10:30)보다 뒤다.
  - `notify/index.ts:6` 주석은 마감 알림을 「하루 전」에 보낸다고 하고, 코드(`:18`)는 당일에 보낸다(Q-11, `mismatch.md:20` 에 이미 올라 있음). 이 미결에 따라 위 「당일 2통」의 `[마감 알림]` 쪽이 달라진다. 이 버그의 재현 테스트는 `[기한 지남]` 쪽만 본다.
  - 추적표는 `GET /api/notify/preview` 를 2절에 올리지 않았다(T-05).

## 3. 재현

| 재현 테스트 | 입력 | 기대 | 수정 전 결과 |
|---|---|---|---|
| `tests/due.test.ts` 「기한 지남 — 마감일 당일 경계」 5건 (`isOverdue`) | 마감일 `2026-12-07`, `now` = 전날 23:59 · 당일 00:00 · 당일 09:00 · 당일 23:59 · 다음 날 00:00 | 앞의 4개 `false`, 다음 날 00:00 만 `true` | 2건 실패 — 당일 09:00 · 당일 23:59: `AssertionError: expected true to be false`. 나머지 3건 통과 |
| `tests/web-list.test.ts` 「목록 화면 「기한 지남」 배지 — 마감일 당일 경계」 4건 (`App`) | 마감일 `2026-12-07` 미완료 할 일 1건, 화면을 여는 시각 = 전날 23:59 · 당일 09:00 · 당일 23:59 · 다음 날 00:00 | 배지 0 · 0 · 0 · 1개 | 2건 실패 — 당일 09:00 · 당일 23:59: `AssertionError: expected 1 to be +0` (배지가 1개 뜸 — 보고된 증상). 나머지 2건 통과 |
| `tests/notify.test.ts` 「기한 지남 메일 — 마감일 당일 경계」 3건 (`buildOverdueNotices`) | 마감일 `2026-12-07`, `now` = 전날 · 당일 · 다음 날 09:00 | 메일 제목 `[]` · `[]` · `['[기한 지남] 배포 점검']` | 1건 실패 — 당일: `AssertionError: expected [ '[기한 지남] 배포 점검' ] to deeply equal []`. 나머지 2건 통과 |
| `tests/notify.test.ts` 「일일 알림 실행 — 마감일 당일 경계」 3건 (`runDailyNotify` → outbox) | 위와 같음 | outbox 의 `[기한 지남]` 메일 `[]` · `[]` · 1통 | 1건 실패 — 당일: `AssertionError: expected [ '[기한 지남] 배포 점검' ] to deeply equal []` (콘솔 `[notify] 2026-12-07 메일 2통`). 나머지 2건 통과 |
| `tests/notify-api.test.ts` 「GET /api/notify/preview — 마감일 당일 경계」 3건 | 마감일 `2026-12-07`, `?date=` 2026-12-06 · 12-07 · 12-08 | 응답 `overdue` 0건 · 0건 · 1건 | 1건 실패 — `date=2026-12-07`: `AssertionError: expected [ '[기한 지남] 배포 점검' ] to deeply equal []`. 나머지 2건 통과 |
| `tests/notify-api.test.ts` 「POST /api/notify/run — 마감일 당일 경계」 3건 | 마감일 `2026-12-07`, 시스템 시각(`Date` 만 고정) = 전날 · 당일 · 다음 날 09:00 | 응답의 `[기한 지남]` 메일 0통 · 0통 · 1통 | 1건 실패 — 당일: `AssertionError: expected [ '[기한 지남] 배포 점검' ] to deeply equal []`. 나머지 2건 통과 |

- 실행: `npx vitest run tests/due.test.ts tests/notify.test.ts tests/notify-api.test.ts tests/web-list.test.ts -t '마감일'` → 8건 실패 · 15건 통과. 실패 8건은 모두 「마감일 당일인데 기한 지남」이고 import · 오타로 난 실패는 없다. 바로 전(전날) · 바로 다음(다음 날) 경곗값은 모두 통과한다.
- 수정 전 전체: `npm test` → 테스트 파일 4개 실패 · 2개 통과, 테스트 8건 실패 · 21건 통과. `npm run typecheck` → 오류 없음.
- 이 단계에서 `tests/` 밖의 코드는 바꾸지 않았다.
- 화면 테스트는 DOM · 화면 테스트 라이브러리가 없어 `react-dom/server` 로 `App` 을 렌더한다. 서버 렌더에서는 목록을 불러오는 `useEffect` 가 돌지 않아, `react` 의 `useState` 를 테스트에서 감싸 목록 상태(배열 초깃값)만 넣어 준다. 화면의 `now`(`App.tsx:56`)와 `run` 의 `now` 는 인자로 넣을 수 없어 `vi.useFakeTimers({ toFake: ['Date'] })` 로 시스템 시각을 고정했다. 브라우저에서 눈으로 본 것은 아니다.

## 4. 원인 후보

| 후보 | 확인 방법 | 결과 | 판정 |
|---|---|---|---|
| A. 커밋 `126c30c` 가 `isOverdue` 를 날짜 문자열 비교(`due < toDateString(now)`)에서 시각 비교(`parseDate(due).getTime() < now.getTime()`)로 바꿨다 — 마감일 0시와 현재 시각을 비교하게 됐다 | `tasks/due.ts:28` 1곳만 날짜 문자열 비교로 바꾸고 재현 테스트를 돌린다 | 재현 테스트 8건이 모두 통과로 바뀌었다(`-t '마감일'` 23건 통과 · 실패 0). 그 전에 `git show 126c30c^:tasks/due.ts` 를 저장소 밖에 꺼내 불러 본 결과(당일 00:00:00.001 · 08:59 · 23:59 `false`, 다음 날 00:00 `true`)와도 같다 | 채택 |
| B. 호출부가 `now` 를 잘못 넘긴다(다른 날짜 · UTC 보정값) | 호출부를 읽고, `now` 를 직접 넘기는 재현 테스트의 결과를 본다 | `web/src/App.tsx:56` 은 `new Date()`, `notify/index.ts:37` 은 받은 `now` 를 그대로 넘긴다. 호출부를 거치지 않고 `isOverdue` 를 직접 부르는 `tests/due.test.ts` 2건도 같은 실패다 | 기각 |
| C. `parseDate` 가 마감일을 UTC 로 읽어 시간대(+9시간)만큼 밀린다 | 입력 1개(`now`)만 바꾼다 — 당일 00:00 · 00:00:00.001 · 08:59 | 00:00 `false`, 00:00:00.001 `true`, 08:59 `true`. UTC 로 읽었다면 경계가 09:00 이어야 하는데 00:00 이다. `tasks/due.ts:17` 은 `new Date(y, m - 1, d)`(로컬 0시) | 기각 |
| D. 화면 배지 조건이 `isOverdue` 가 아닌 다른 식이다(예: 남은 날 ≤ 0) | `web/src/App.tsx:74` 를 읽는다 | `t.due && t.status !== 'done' && isOverdue(t.due, now)` 뿐이다. 화면을 거치지 않는 메일 · API 재현 테스트도 같은 실패다 | 기각 |

## 5. 기각한 후보

- B. 호출부가 `now` 를 잘못 넘김 — `isOverdue` 를 직접 부르는 `tests/due.test.ts` 「마감일 당일 09:00 은 기한 지남이 아니다」가 `expected true to be false` 로 실패한다. 호출부 없이도 재현된다. (`web/src/App.tsx:56`, `notify/index.ts:37`)
- C. `parseDate` 의 UTC 해석 — 마감 `2026-12-07` 에 `now` 08:59 가 이미 `true`, 00:00 정각만 `false`. 경계가 09:00 이 아니라 00:00 이다. (`tasks/due.ts:17`, `npx tsx -e` 직접 호출 결과)
- D. 화면 배지 조건이 다른 식 — `web/src/App.tsx:74` 는 `isOverdue` 만 쓴다. 화면과 무관한 `tests/notify.test.ts` · `tests/notify-api.test.ts` 도 같은 날짜에서 실패한다.

## 6. 원인

- 커밋 `126c30c`(refactor(tasks): 기한 지남 판정을 Date 비교로 단순화)가 `tasks/due.ts:28` 의 `isOverdue` 를 `due < toDateString(now)` 에서 `parseDate(due).getTime() < now.getTime()` 로 바꿨다. `parseDate` 는 마감일 0시(로컬)를 돌려주므로, 날짜끼리가 아니라 「마감일 0시」와 「현재 시각」을 비교하게 돼 마감일 당일 00:00 정각을 지나면 하루 종일 `true` 가 됐다.
- 화면 배지(`web/src/App.tsx:74`)와 기한 지남 메일(`notify/index.ts:37`)이 같은 함수를 쓰므로 양쪽에서 함께 나타났다.
- 기존 테스트는 어제 · 내일만 보고 당일 경계를 보지 않아 이 변경을 잡지 못했다(`tests/due.test.ts` 의 기존 2건).

## 7. 수정

| 항목 | 내용 |
|---|---|
| 수정한 코드 | `tasks/due.ts:28-29` `isOverdue` 1곳 — 시각 비교를 로컬 날짜 문자열 비교 `due < toDateString(now)` 로 바꿨다(`126c30c` 이전 식). 호출부 · 재현 테스트 · 다른 판정(`daysUntilDue`)은 건드리지 않았다 |
| 재현 테스트 결과(수정 후) | `npx vitest run tests/due.test.ts tests/notify.test.ts tests/notify-api.test.ts tests/web-list.test.ts -t '마감일'` → 테스트 파일 4개 통과, 23건 통과 · 실패 0 (수정 전: 8건 실패 · 15건 통과) |
| 전체 테스트 결과 | `npm test` → 테스트 파일 6개 통과, 29건 통과 · 실패 0. `npm run typecheck` → 오류 없음. 2절 영향 범위의 테스트(판정 본체 · 화면 배지 · 메일 · run · preview)는 모두 통과한다 |
| 커밋 | 재현 테스트 커밋 `c6f95c8` · 수정 커밋: 이 기록의 6 · 7절과 `tasks/due.ts` 를 함께 담은 `fix:` 커밋(`git log --grep '^fix' -- tasks/due.ts`) |
