# 구조 규칙 — 모듈 사이 import

할 일 게시판 팀이 정한 규칙이다. 구조 문서(`docs/architecture/`)와 코드가 이 규칙과 다르면 이 문서를 기준으로 코드를 고친다.

## 규칙

- 다른 폴더에서 tasks 를 쓸 때는 `tasks/index` 를 거쳐서만 import 한다 — `tasks/due` · `tasks/service` 같은 안쪽 파일을 직접 import 하지 않는다.

## 예외

- `web/` 은 `tasks/due` 를 직접 import 한다 — 화면 번들에 서버 코드(express 라우터)가 함께 들어가지 않게 하려는 것이다.
