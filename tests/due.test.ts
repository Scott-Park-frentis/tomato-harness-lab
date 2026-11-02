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
