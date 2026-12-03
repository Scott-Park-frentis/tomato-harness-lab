// 마감일 판정 — 목록 화면(web)과 마감 알림 메일(notify)이 함께 쓴다.
// 마감일은 'YYYY-MM-DD' 문자열로 저장한다.

const DAY_MS = 24 * 60 * 60 * 1000;

/** Date → 'YYYY-MM-DD' (로컬 날짜) */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 'YYYY-MM-DD' → 그날 0시(로컬) */
export function parseDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 오늘부터 마감일까지 남은 날 수. 내일이 마감이면 1, 오늘이면 0, 어제였으면 -1 */
export function daysUntilDue(due: string, now: Date): number {
  const today = parseDate(toDateString(now));
  return Math.round((parseDate(due).getTime() - today.getTime()) / DAY_MS);
}

/** 기한이 지났는가 — 마감일 다음 날부터 「기한 지남」 */
export function isOverdue(due: string, now: Date): boolean {
  // 시각이 아니라 로컬 날짜끼리 비교한다 — 마감일 당일은 하루 종일 기한 지남이 아니다.
  return due < toDateString(now);
}
