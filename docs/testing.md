# 테스트

실행 명령은 CLAUDE.md 에 있다. 여기는 테스트를 쓸 때의 규칙이다.

- 저장소가 메모리 배열이라 테스트끼리 상태가 샌다. `beforeEach` 에서 `resetTasks()` 로 비우고, 메일을 검증하는 테스트는 `clearOutbox()` 도 부른다.
- 날짜 로직은 `now: Date` 를 인자로 받는다. 테스트는 `new Date(2026, 11, 7, 9, 0)` 처럼 고정 시각을 넘기고, 현재 시각에 기대지 않는다.
- API 테스트는 `createApp()` 을 supertest 에 넘긴다(포트를 열지 않음).
- vitest 가 `NODE_ENV=test` 를 넣으므로 테스트 중에는 파일 로그와 `[mail]` 콘솔 출력이 꺼진다.
