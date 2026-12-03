# tasks 모듈 명세서

> graph.sh 출력 근거로 만든 문서. 직접 고치지 말고 `/arch-map` 을 다시 실행한다.

## 맡는 일

할 일을 메모리 배열에 저장하고 상태를 바꾼다 — `tasks/service.ts`
마감일 판정(남은 날 수 · 기한 지남)을 맡는다 — `tasks/due.ts`
목록 조회 · 등록 · 상태 변경 라우터(`tasksRouter`)를 내보낸다 — `tasks/routes.ts`

## 의존

```
tasks → notify — 순환
```

## 의존받음

```
comments → tasks
notify → tasks
```

## 규칙

- `notify` 와 서로 import 하는 순환(`순환 1: notify → tasks → notify`)에 들어 있다. 두 모듈 사이에 import 를 더할 때는 순환이 넓어지지 않는지 `graph.sh` 로 다시 확인한다.
- 상태는 `todo` · `doing` · `done` 3개뿐이다 — `tasks/service.ts:3`
- 상태 변경 메일은 상태가 실제로 바뀐 때만 보낸다 — `tasks/service.ts:41-43`
- 입력 오류는 `ValidationError` 를 던지고 라우터가 400 `{ error }` 로 바꾼다 — `tasks/service.ts:12`, `tasks/routes.ts`
- 마감일은 `'YYYY-MM-DD'` 문자열로 저장하고 로컬 시간대 기준으로 판정한다 — `tasks/due.ts`
- `tasks/due.ts` 는 화면(`web/src/App.tsx`)도 직접 import 하므로 Node 전용 API 를 쓰지 않는다 — `docs/architecture.md`
