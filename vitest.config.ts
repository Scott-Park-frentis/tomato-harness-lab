import { defineConfig } from 'vitest/config';

// npm test 는 tests/ 만 실행한다 (package.json 의 --dir tests).
// 다른 폴더의 테스트 파일 1개는 경로를 주어 실행한다: npx vitest run bisect/title-100.test.ts
export default defineConfig({
  test: { environment: 'node' },
});
