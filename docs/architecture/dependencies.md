# 외부 의존성 명세서

> deps-audit.sh 출력 근거로 만든 문서. 직접 고치지 말고 `/arch-map` 을 다시 실행한다.
> 버전 · 라이선스 · 취약점 수는 2026-12-03 에 실행한 deps-audit.sh 출력 값이다.

## 외부 의존성 (package.json 직접 의존 16개)

| 패키지 | 범위 | 설치 버전 | 라이선스 | 구분 |
|---|---|---|---|---|
| express | ^5.3.0 | 5.3.0 | MIT | dependencies |
| react | ^19.3.1 | 19.3.1 | MIT | dependencies |
| react-dom | ^19.3.1 | 19.3.1 | MIT | dependencies |
| @mermaid-js/mermaid-cli | ^11.17.1 | 11.17.1 | MIT | devDependencies |
| @types/express | ^5.0.6 | 5.0.6 | MIT | devDependencies |
| @types/node | ^22.20.7 | 22.20.7 | MIT | devDependencies |
| @types/react | ^19.3.3 | 19.3.3 | MIT | devDependencies |
| @types/react-dom | ^19.3.0 | 19.3.0 | MIT | devDependencies |
| @types/supertest | ^7.2.1 | 7.2.1 | MIT | devDependencies |
| @vitejs/plugin-react | ^6.3.1 | 6.3.1 | MIT | devDependencies |
| exceljs | ^4.4.0 | 4.4.0 | MIT | devDependencies |
| supertest | ^7.3.2 | 7.3.2 | MIT | devDependencies |
| tsx | ^4.23.15 | 4.23.15 | MIT | devDependencies |
| typescript | ^5.9.3 | 5.9.3 | Apache-2.0 | devDependencies |
| vite | ^8.4.1 | 8.4.1 | MIT | devDependencies |
| vitest | ^5.1.2 | 5.1.2 | MIT | devDependencies |

## 라이선스

라이선스 집계: Apache-2.0 1 · MIT 15

## 취약점

취약점 (npm audit): 총 7 — critical 0 · high 0 · moderate 2 · low 5 · info 0

- @mermaid-js/layout-elk (low) <=0.2.3
- @mermaid-js/layout-tidy-tree (low) <=1.0.0
- @mermaid-js/mermaid-cli (low) 11.1.1 - 12.0.0
- exceljs (moderate) >=3.5.0
- katex (low) 0.11.0 - 0.18.1
- mermaid (low) 10.9.0-rc.1 - 12.1.0
- uuid (moderate) <11.1.1
