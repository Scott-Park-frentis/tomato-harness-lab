# 첨부파일 업로드 500 오류 — 원인 분석

- 분석일: 2026-12-03
- 범위: 원인 분석까지. 코드와 테스트는 수정하지 않았다.

## 원인 한 줄

커밋 `7a46f00` 이 저장 경로 기본값을 `data/uploads` → `storage/attachments` 로 바꾸면서 폴더를 만드는 `fs.mkdirSync(UPLOAD_DIR, { recursive: true })` 를 함께 지워, 존재하지 않는 폴더에 `fs.writeFileSync` 를 하다가 ENOENT 가 나고 `app.ts` 오류 미들웨어가 500 으로 돌려준다.

## 근거

### 로그 (`logs/server.log`, 시각은 UTC)

| 줄 | 내용 | 뜻 |
|---|---|---|
| 3 | `00:35:02.118Z INFO POST /api/tasks/2/files 201 4ms` | 09:35 KST 에는 업로드가 성공했다 |
| 11–12 | `02:12:03.421Z ERROR POST /api/tasks/3/files 처리 실패` / `Error: ENOENT: no such file or directory, open 'storage/attachments/3-회의록.pdf'` | 11:12 KST 첫 실패. 경로가 새 기본값 `storage/attachments` 다 |
| 14–16 | `at Object.writeFileSync` ← `saveAttachment (files/upload.ts:20:6)` ← `files/routes.ts:13:22` | 던지는 곳은 `upload.ts` 20행의 `fs.writeFileSync(storedAt, data)` |
| 23 | `02:12:03.423Z INFO POST /api/tasks/3/files 500 2ms` | 그 예외가 500 응답이 됐다 |
| 25–26, 37 | `POST /api/tasks/5/files` · `5-화면설계.png` · 500 | 같은 오류 |
| 40–41, 52 | `POST /api/tasks/7/files` · `7-견적서.xlsx` · 500 | 같은 오류 |

- 3번 줄 이후의 업로드 3건은 전부 실패했고, 오류 메시지 · 스택이 모두 같다.
- 실패한 3건은 할 일 번호 · 확장자가 제각각이다(pdf · png · xlsx).

### 커밋 (`git log`)

| 커밋 | 시각 (KST) | 내용 |
|---|---|---|
| `7a46f00` refactor(files): 첨부파일 저장 경로를 환경 변수로 분리 | 12-03 10:05 | `files/upload.ts` 2줄 변경. 아래 diff |

```diff
-const UPLOAD_DIR = path.join('data', 'uploads');
-fs.mkdirSync(UPLOAD_DIR, { recursive: true });
+// 저장 경로는 환경 변수로 받는다. 폴더는 배포 스크립트가 만든다.
+const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.join('storage', 'attachments');
```

- 시간 순서가 맞는다: 마지막 성공 09:35 KST(로그 3줄) → 커밋 10:05 KST → 첫 실패 11:12 KST(로그 11줄).
- 주석은 「폴더는 배포 스크립트가 만든다」 고 하지만 저장소에 배포 스크립트가 없다(`scripts/` 에는 `dev.mjs` · `export-docs.mjs` · `render-diagrams.mjs` · `trace-check.mjs` 뿐). `storage/` 폴더도 없고 `.gitignore` 에 들어 있어 커밋으로 생길 수도 없다.

### 재현 (코드 수정 없이 `createApp()` 에 supertest 로 요청, 한 번에 조건 1개)

| 순서 | 조건 | 결과 |
|---|---|---|
| 1 | 현재 코드 그대로, `회의록.pdf` | 500 `{"error":"서버 오류"}` — 로그와 같은 증상 |
| 2 | 1 에서 파일명만 영문 `minutes.pdf` 로 | 500 — 파일명과 무관 |
| 3 | 1 에서 `UPLOAD_DIR` 만 실제로 있는 임시 폴더로 | 201 — 폴더만 있으면 성공 |

## 기각한 후보

| 후보 | 기각 근거 |
|---|---|
| 한글 파일명 · 파일명 처리 문제 | 재현 2 에서 영문 파일명도 500, 재현 3 에서 한글 파일명이 201. ENOENT 는 파일이 아니라 상위 폴더가 없어서 난다 |
| `UPLOAD_DIR` 환경 변수를 잘못 넣음 | 로그 12 · 26 · 41줄의 경로가 코드 기본값 `storage/attachments` 와 같다. 값이 잘못 들어간 것이 아니라 기본값의 폴더가 없는 것이다. (`.env` 는 읽기 권한이 막혀 직접 열어 보지 않았다 — 아래 「확인하지 못한 것」 참고) |
| `28bb26b` 제목 검증을 라우터로 앞당김 — 같은 접두사 `/api/tasks` 라 업로드 요청을 가로챘을 가능성 | 바뀐 곳은 `POST /` 핸들러뿐이다. 로그 16줄 스택이 `files/routes.ts:13` 까지 들어왔고, 이 검증에 걸렸다면 500 이 아니라 400 이다 |
| `126c30c` 기한 지남 판정 변경 | `tasks/due.ts` 만 바꿨고 스택(로그 13–16줄)에 `tasks/` 가 없다 |
| 본문 크기 제한(`express.json({ limit: '5mb' })`) 초과 | 그 경우 413 이고 `saveAttachment` 까지 오지 않는다. 로그는 `writeFileSync` 의 ENOENT 다 |
| 라우터 마운트 문제 | 로그 10줄 `GET /api/tasks/3/files 200` 이 실패 5ms 전에 정상 응답했다 |

## 확인하지 못한 것

- `.env` 에 `UPLOAD_DIR` 이 있는지: 파일 읽기가 거부돼 확인하지 않았다. 다만 `files/upload.ts` 12행은 모듈을 불러올 때 값을 읽는데, `server/main.ts` 는 2행에서 `./app` 을 import 한 뒤 5행에서 `loadEnv()` 를 부른다. import 가 먼저 평가되므로 `.env` 에 `UPLOAD_DIR` 을 넣어도 이 상수에는 반영되지 않는다(셸 환경 변수로 넣은 경우만 반영). 수정할 때 함께 다뤄야 한다.
- 운영 서버(`/srv/tomato-harness-lab`)에 `7a46f00` 이 배포된 정확한 시각: 로그에 재시작 기록이 없다. 시간 순서와 오류 경로로 추정했다.

## 함께 발견한 문서 불일치 (수정하지 않음)

`docs/architecture.md` · `docs/architecture/modules/files.md` · `docs/design/아키텍처설계서.md` · `docs/diagrams/아키텍처구조도.mmd` 는 저장 위치를 `data/uploads/` 로 적고 있고, 코드는 `storage/attachments` 다. 어느 쪽이 맞는지 정한 뒤 고쳐야 한다.
