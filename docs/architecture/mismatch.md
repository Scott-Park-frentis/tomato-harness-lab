# 설계 대조 — 불일치 목록

> 2026-12-03 에 `docs/design/아키텍처설계서.md` · `docs/design/기능정의서.md` 를 `docs/architecture/`(graph.sh 출력 근거)와 코드에 대조한 결과다.
> 코드와 설계 문서는 고치지 않았다. 「기준」 칸은 어느 쪽이 맞는지 정하는 사람이 채운다 — 채우기 전에는 「조치」를 실행하지 않는다.

## 1. 불일치

유형은 「문서에만 있음 · 코드에만 있음 · 내용이 다름」 3가지다. 문서 근거의 줄 번호는 `파일:줄` 이다.

| 유형 | 문서 근거 | 코드 근거(파일:줄) | 기준 | 조치 |
|---|---|---|---|---|
| 문서에만 있음 | `docs/design/아키텍처설계서.md:31` — `server/` 의 의존에 `comments/` 가 있다. (신규) 표시가 없다. | `server/app.ts:2-4` — import 는 tasks · notify · files 뿐이다. `server/app.ts:19-21` — 마운트한 라우터도 3개다. | 미구현 | 2차 계획이면 설계서의 이 의존에 (신규) 표시를 붙이고 아래 「미구현」 표로 옮긴다. 현행 서술이면 설계서에서 뺀다. |
| 문서에만 있음 | `docs/design/아키텍처설계서.md:30` · `:32` · `:34` — 3절 역할 칸에 담당자 선택 · 거르기, 댓글 화면 · 라우터 · 삭제 표시, 데이터베이스 저장이 (신규) 표시 없이 적혀 있다. | `web/src/App.tsx:6-11` · `tasks/service.ts:5-10` — `Task` 에 담당자가 없다. `tasks/service.ts:16` · `comments/index.ts:10` — 저장은 메모리 배열이다. `comments/index.ts:13-24` — 삭제 함수 · 라우터가 없다. | 미구현 | 2차 계획이면 현행과 구분되게 표시를 붙인다. 표시를 붙이면 「미구현」 표의 FN-005 ~ FN-011 · 데이터베이스 접근(신규) 행과 같은 내용이다. |
| 문서에만 있음 | `docs/design/아키텍처설계서.md:42` · `:44` · `:45` · `:46` · `:47` — 4절 기술 결정(SQLite 저장, 요청 헤더의 사용자 이름, 댓글 삭제 표시, 사원 목록에서 담당자 선택, 서버에서 담당자 조건 거르기)에 표시가 없다. | `package.json:17-36` — SQLite 의존성이 없다. `comments/index.ts:13` — 쓴 사람은 함수 인자이고 요청 헤더를 읽는 코드가 없다. `comments/index.ts:3-8` — 삭제 표시 항목이 없다. `tasks/routes.ts:6-8` — 목록 요청에 조건이 없다. | 미구현 | 2차 계획으로 확정하면 4절에도 표시를 붙여 현행과 구분한다. |
| 코드에만 있음 | `docs/design/아키텍처설계서.md:28-36` — 3절 모듈 표에 `files/` 행이 없다. 1절(`:16`)과 `server/` 의 의존(`:31`)에만 나온다. | `files/index.ts:1-2` · `files/upload.ts:17` · `files/routes.ts:4` · `server/app.ts:20`. 구조 문서에는 `docs/architecture/modules/files.md` 가 있다. | 코드 | 설계서 3절에 `files/` 행을 더할지 정한다. 첨부 파일 개선은 3차 개발(요청서 4)이라 「이번에 바꾸지 않는다」 행이 될 수 있다. |
| 코드에만 있음 | `docs/design/기능정의서.md:24-37` — 기능 목록에 첨부 저장 · 조회가 없다. `docs/analysis/요구사항추적표.md:53`(T-05)이 미결(Q-22)로 올려 두었다. | `files/routes.ts:7`(POST `/:id/files`) · `files/routes.ts:17`(GET `/:id/files`) · `server/app.ts:20` | 담당자 확인 | 미결(Q-22)을 풀어 기능 목록에 올릴지 정한다. 올리려면 근거가 될 요구사항이 먼저 필요하다. |
| 코드에만 있음 | `docs/design/기능정의서.md:35-37` — 알림 메일 기능(FN-012 ~ FN-014)에 미리 보기가 없다. T-05 · 미결(Q-22)에 올라 있다. | `notify/routes.ts:8-16`(GET `/preview`) · `server/app.ts:21` | 담당자 확인 | 위와 같다 — 미결(Q-22). |
| 내용이 다름 | `docs/design/아키텍처설계서.md:16` · `:30-31` — `server/` · `web/` 을 모듈로 센다. `docs/architecture/overview.md:34` · `docs/architecture/graph.txt:2-5` — 모듈은 comments · files · notify · tasks 4개뿐이다. | `server/app.ts:1` · `web/src/App.tsx:1` — 폴더와 코드는 있다. `server/` · `web/` 에 `index.ts` 가 없어 graph.sh 가 모듈로 보지 않는다. | 담당자 확인 | 모듈의 기준(최상위 폴더 · `index.ts` 가 있는 폴더)을 하나로 정한다. 구조 문서 쪽을 바꾸려면 graph.sh 의 추출 기준을 고치고 `/arch-map` 을 다시 실행한다. |
| 내용이 다름 | `docs/design/아키텍처설계서.md:32-33` — `tasks/` 의 의존에 `notify/`, `notify/` 의 의존에 `tasks/` 를 따로 적고 순환이라고 밝히지 않는다. `notify/` 는 「이번에 바꾸지 않는다」. `docs/architecture/overview.md:48` — `순환 1: notify → tasks → notify`. | `tasks/service.ts:1` · `notify/index.ts:1` · `notify/routes.ts:3` | 코드 | 목표 구조가 이 순환을 그대로 두는지 정한다. 두면 설계서에 순환임을 적고, 끊으면 끊는 방향을 설계서에 먼저 정한다. |
| 내용이 다름 | `docs/design/기능정의서.md:35` — FN-012 의 보내는 날을 「코드(마감 당일)와 주석(하루 전)이 달라 미결(Q-11)」로 적었다. | `notify/index.ts:6` — 주석은 「마감 하루 전에 보낸다」. `notify/index.ts:7` · `notify/index.ts:18` — `left < 1 && left >= 0` 이라 남은 날이 0(마감 당일)일 때만 보낸다. | 담당자 확인 | 미결(Q-11)을 풀어 어느 쪽을 「그대로」 둘지 정한다. 정한 쪽에 맞춰 코드나 주석 · 기능 정의서를 고친다. |

## 2. 미구현 — (안) · (신규) 표시가 붙은 2차 계획

설계 문서가 2차 계획이라고 표시한 항목이다. 불일치가 아니라 아직 만들지 않은 것이라 따로 모았다.

- (신규) 표시는 아래 9건이다.
- (안) 표시는 `docs/design/` · `docs/analysis/` · `docs/diagrams/*.mmd` 어디에도 없다.

「설계가 정한 모듈」은 아키텍처 설계서 3절에서 그 기능의 관련 요구사항을 맡은 모듈이다.

| 항목 | 문서 근거 | 코드 근거(파일:줄) | 설계가 정한 모듈 |
|---|---|---|---|
| 사원 목록(신규) 모듈 | `docs/design/아키텍처설계서.md:35`, 의존으로 `:31` · `:32` | 없음 — 최상위 폴더는 comments · files · notify · server · tasks · web 뿐이다 | 사원 목록(신규) — 폴더 위치는 미결(Q-19) |
| 데이터베이스 접근(신규) 모듈 · 데이터베이스(신규) | `docs/design/아키텍처설계서.md:36`, 의존으로 `:32` · `:34` · `:35`, `docs/diagrams/아키텍처구조도.mmd:11` · `:17` | 없음 — `package.json:17-36` 에 SQLite 의존성이 없고 저장은 메모리 배열이다(`tasks/service.ts:16` · `comments/index.ts:10`) | 데이터베이스 접근(신규) — 폴더 위치는 미결(Q-19), 라이브러리는 미결(Q-18) |
| FN-005 담당자 지정(신규) | `docs/design/기능정의서.md:28` | 없음 — `tasks/service.ts:5-10` 의 `Task` 에 담당자가 없다 | `tasks/` · 사원 목록(신규) · `server/` · `web/` |
| FN-006 담당자별 목록 거르기(신규) | `docs/design/기능정의서.md:29` | 없음 — `tasks/routes.ts:6-8` · `tasks/service.ts:52-54` 는 조건 없이 전체를 준다 | `tasks/` · `web/` |
| FN-007 사원 목록 조회(신규) | `docs/design/기능정의서.md:30` | 없음 | 사원 목록(신규) · `server/` · `web/` |
| FN-008 사원 목록 등록(신규) | `docs/design/기능정의서.md:31` | 없음 | 사원 목록(신규) |
| FN-009 댓글 작성(신규) | `docs/design/기능정의서.md:32` | 일부 있음 — 함수는 `comments/index.ts:13`. 라우터(`server/app.ts:19-21`) · 화면 · 요청 헤더 처리는 없다 | `comments/` · `server/` · `web/` |
| FN-010 댓글 조회(신규) | `docs/design/기능정의서.md:33` | 일부 있음 — 함수는 `comments/index.ts:22`. 라우터 · 화면은 없다 | `comments/` · `web/` |
| FN-011 댓글 삭제(신규) | `docs/design/기능정의서.md:34` | 없음 — `comments/index.ts:3-8` 에 삭제 표시 항목이 없다 | `comments/` · `web/` |

상위 기능 「담당자 · 사원 목록(신규)」(`docs/design/기능정의서.md:28-31`, `docs/diagrams/기능차트.mmd:6`)은 FN-005 ~ FN-008 로 이미 세었다.

## 3. 대조해서 같았던 것

- 모듈 의존: 설계서 3절의 `tasks/ → notify/` · `notify/ → tasks/` · `comments/ → tasks/` 는 `docs/architecture/graph.txt:2-5` 와 같다.
- 현행 구조(설계서 1절): 메모리 배열 저장, 첨부 본문만 `data/uploads/`, 화면의 `/api` 프록시와 `tasks/due.ts` 직접 import 는 코드와 같다.
- 기능 FN-001 ~ FN-004 · FN-013 · FN-014 의 처리 규칙은 코드와 같다(`tasks/service.ts:22-25` · `:32-43` · `:52-54`, `tasks/due.ts:27-29`, `web/src/App.tsx:74`, `notify/index.ts:34-43` · `:56-64`).
