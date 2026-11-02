import fs from 'node:fs';
import path from 'node:path';

// 서버 로그 — logs/server.log 에 한 줄씩 덧붙인다. 테스트 중에는 쓰지 않는다.
export const LOG_FILE = path.join('logs', 'server.log');

export function log(level: 'INFO' | 'WARN' | 'ERROR', message: string): void {
  if (process.env.NODE_ENV === 'test') return;
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  fs.appendFileSync(LOG_FILE, `${new Date().toISOString()} ${level.padEnd(5)} ${message}\n`);
}
