# notify 모듈 명세서

> graph.sh 출력 근거로 만든 문서. 직접 고치지 말고 `/arch-map` 을 다시 실행한다.

## 맡는 일

마감 알림 · 기한 지남 · 상태 변경 메일을 만들고 보낸다 — `notify/index.ts`
메일은 실제로 보내지 않고 메모리 outbox 에 쌓는다 — `notify/mailer.ts`
미리 보기(`GET /preview`)와 수동 실행(`POST /run`) 라우터를 둔다 — `notify/routes.ts`

## 의존

```
notify → tasks — 순환
```

## 의존받음

```
tasks → notify
```

## 규칙

- `tasks` 와 서로 import 하는 순환(`순환 1: notify → tasks → notify`)에 들어 있다. 두 모듈 사이에 import 를 더할 때는 순환이 넓어지지 않는지 `graph.sh` 로 다시 확인한다.
- 「기한 지남」 판정은 `tasks` 의 `isOverdue` 를 그대로 쓴다. 화면 표시와 같은 판정이어야 하므로 여기서 따로 계산하지 않는다 — `notify/index.ts:33-37`
- 날짜 로직은 `now: Date` 를 인자로 받는다 — `notify/index.ts:15`, `docs/testing.md`
- `NOTIFY_ENABLED=false` 면 일일 알림과 상태 변경 알림을 모두 보내지 않는다 — `notify/index.ts:10-12`
- 받는 사람은 `TEAM_MAIL` 하나다 — `notify/mailer.ts:16`
