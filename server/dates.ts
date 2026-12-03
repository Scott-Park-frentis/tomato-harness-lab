import { toDateString } from '../tasks/index';

/** 오늘에서 n 일 뒤 날짜 문자열 (시드 데이터용) */
export function addDaysString(now: Date, n: number): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  return toDateString(d);
}
