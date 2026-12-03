# files 모듈 명세서

> graph.sh 출력 근거로 만든 문서. 직접 고치지 말고 `/arch-map` 을 다시 실행한다.

## 맡는 일

할 일 첨부파일을 저장하고 목록을 돌려준다. 본문을 base64 문자열로 받아 `data/uploads/` 에 쓰고, 첨부 목록은 메모리 배열에 둔다 — `files/upload.ts`
`POST · GET /:id/files` 라우터(`filesRouter`)를 내보낸다 — `files/routes.ts`

## 의존

```
files → (없음)
```

## 의존받음

(없음 — graph.sh 출력에 `… → files` 줄이 없다)

## 규칙

- 다른 모듈을 import 하지 않는다. 지금처럼 독립으로 둔다 — `files/upload.ts`, `files/routes.ts`
- 저장 파일 이름은 `<할 일 id>-<path.basename(파일 이름)>` 이다. 경로 구분자를 떼어 내는 `path.basename` 을 빼지 않는다 — `files/upload.ts:19`
- 입력 오류는 400 `{ error }` 로 답하고, 메시지는 한국어로 쓴다 — `files/routes.ts:10`
