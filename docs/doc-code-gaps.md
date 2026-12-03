# 문서와 코드가 어긋나는 곳

`openapi.yaml` 은 스스로 「API 의 원본」이라고 적고 있고 README 에는 설계 규칙이 있지만, 현재 코드는 아래가 다르다. 고치면 이 목록에서 지운다.

| 문서 | 문서가 말하는 것 | 실제 코드 |
|---|---|---|
| README | notify 는 tasks 를 import 하지 않는다 | `notify/index.ts` · `notify/routes.ts` 가 `tasks/index` 를 import 하고, `tasks/service.ts` 도 `notify/index` 를 import 한다(순환) |
| README | `comments → notify`(댓글 알림) | `comments/index.ts` 는 notify 를 호출하지 않는다 |
| README | 모듈은 3개 | `files/` 가 네 번째 모듈이고, README · `openapi.yaml` · CHANGELOG 어디에도 첨부파일 API 가 없다 |
| README | 마감 하루 전에 알림 | `notify/index.ts` 의 `shouldRemind` 는 남은 날이 0 일 때(마감 당일)만 참이다 |
| openapi | `GET /tasks` 는 마감일 오름차순 | `listTasks()` 는 저장한 순서대로 반환한다 |
| openapi | `due` 는 `format: date` | `createTask` 는 `due` 를 검증하지 않는다 |
| .gitignore | — | `server/log.ts` 가 쓰는 `logs/` 가 빠져 있다 |
