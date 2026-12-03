# comments 모듈 명세서

> graph.sh 출력 근거로 만든 문서. 직접 고치지 말고 `/arch-map` 을 다시 실행한다.

## 맡는 일

할 일에 댓글을 달고(`addComment`) 할 일별 댓글을 조회한다(`listComments`). 댓글은 모듈 수준 메모리 배열에 쌓는다. 라우터가 없어 HTTP 로는 노출되지 않는다 — `comments/index.ts`

## 의존

```
comments → tasks
```

## 의존받음

(없음 — graph.sh 출력에 `… → comments` 줄이 없다)

## 규칙

- 할 일이 있는지는 `tasks` 의 `getTask` 로 확인한다. 없는 할 일에는 댓글을 달지 않고 오류를 던진다 — `comments/index.ts:14`
- `tasks` 는 `../tasks/index` 로만 import 한다. `tasks` 가 `comments` 를 import 하게 만들면 순환이 하나 더 생긴다.
- 오류 메시지는 한국어로 쓴다 — `CLAUDE.md`
