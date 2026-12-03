import { describe, expect, it } from 'vitest';
import { isOverdue } from '../tasks/due';

const morning = new Date(2026, 11, 7, 9, 0); // 2026-12-07 09:00

describe('기한 지남', () => {
  it('마감일이 어제면 기한 지남', () => {
    expect(isOverdue('2026-12-06', morning)).toBe(true);
  });

  it('마감일이 내일이면 기한 지남이 아니다', () => {
    expect(isOverdue('2026-12-08', morning)).toBe(false);
  });
});

// 버그 due-today-overdue 재현 — 마감일 당일은 하루 종일 「기한 지남」이 아니다.
describe('기한 지남 — 마감일 당일 경계', () => {
  const due = '2026-12-07';

  it('마감일 전날 23:59 는 기한 지남이 아니다', () => {
    expect(isOverdue(due, new Date(2026, 11, 6, 23, 59))).toBe(false);
  });

  it('마감일 당일 00:00 은 기한 지남이 아니다', () => {
    expect(isOverdue(due, new Date(2026, 11, 7, 0, 0))).toBe(false);
  });

  it('마감일 당일 09:00 은 기한 지남이 아니다', () => {
    expect(isOverdue(due, new Date(2026, 11, 7, 9, 0))).toBe(false);
  });

  it('마감일 당일 23:59 는 기한 지남이 아니다', () => {
    expect(isOverdue(due, new Date(2026, 11, 7, 23, 59))).toBe(false);
  });

  it('마감일 다음 날 00:00 부터 기한 지남이다', () => {
    expect(isOverdue(due, new Date(2026, 11, 8, 0, 0))).toBe(true);
  });
});
