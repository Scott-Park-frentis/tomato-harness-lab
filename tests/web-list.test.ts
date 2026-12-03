import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from '../web/src/App';

// 화면 테스트 라이브러리 · DOM 이 없어 서버 렌더로 목록 HTML 을 만든다.
// 서버 렌더에서는 useEffect(목록 불러오기)가 돌지 않으므로, 목록 상태(배열 초깃값)만 아래 값으로 바꿔 넣는다.
const seed = vi.hoisted(() => ({ tasks: [] as unknown[] }));

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  const useState = (initial: unknown) =>
    Array.isArray(initial) ? [seed.tasks, () => {}] : actual.useState(initial);
  return { ...actual, useState };
});

// 버그 due-today-overdue 재현 — 보고된 증상 그대로: 오늘 마감인 할 일이 목록에서 「기한 지남」에 뜬다.
describe('목록 화면 「기한 지남」 배지 — 마감일 당일 경계', () => {
  beforeEach(() => {
    seed.tasks = [{ id: 1, title: '배포 점검', due: '2026-12-07', status: 'todo' }];
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** 그 시각에 화면을 열었을 때 「기한 지남」 배지 개수 */
  const badges = (now: Date) => {
    vi.setSystemTime(now);
    const html = renderToStaticMarkup(createElement(App));
    expect(html).toContain('배포 점검');
    return html.split('<span class="badge">기한 지남</span>').length - 1;
  };

  it('마감일 전날 23:59 에 열면 배지가 없다', () => {
    expect(badges(new Date(2026, 11, 6, 23, 59))).toBe(0);
  });

  it('마감일 당일 09:00 에 열면 배지가 없다', () => {
    expect(badges(new Date(2026, 11, 7, 9, 0))).toBe(0);
  });

  it('마감일 당일 23:59 에 열면 배지가 없다', () => {
    expect(badges(new Date(2026, 11, 7, 23, 59))).toBe(0);
  });

  it('마감일 다음 날 00:00 에 열면 배지가 1개다', () => {
    expect(badges(new Date(2026, 11, 8, 0, 0))).toBe(1);
  });
});
