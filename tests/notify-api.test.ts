import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app';
import { clearOutbox } from '../notify/index';
import { createTask, resetTasks } from '../tasks/index';

interface MailBody {
  subject: string;
}

const overdueOnly = (mails: MailBody[]) => mails.map((m) => m.subject).filter((s) => s.startsWith('[기한 지남]'));

// 버그 due-today-overdue 재현 — 미리 보기는 그날 아침 9시 기준이다.
describe('GET /api/notify/preview — 마감일 당일 경계', () => {
  beforeEach(() => {
    resetTasks();
    clearOutbox();
    createTask({ title: '배포 점검', due: '2026-12-07' });
  });

  const overdue = async (date: string) => {
    const res = await request(createApp()).get('/api/notify/preview').query({ date });
    expect(res.status).toBe(200);
    return overdueOnly(res.body.overdue);
  };

  it('마감일 전날을 미리 보면 기한 지남이 없다', async () => {
    expect(await overdue('2026-12-06')).toEqual([]);
  });

  it('마감일 당일을 미리 보면 기한 지남이 없다', async () => {
    expect(await overdue('2026-12-07')).toEqual([]);
  });

  it('마감일 다음 날을 미리 보면 기한 지남 1건', async () => {
    expect(await overdue('2026-12-08')).toEqual(['[기한 지남] 배포 점검']);
  });
});

// 버그 due-today-overdue 재현 — run 은 now 를 받지 않으므로 시스템 시각(Date 만)을 고정한다.
describe('POST /api/notify/run — 마감일 당일 경계', () => {
  beforeEach(() => {
    resetTasks();
    clearOutbox();
    createTask({ title: '배포 점검', due: '2026-12-07' });
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const run = async (now: Date) => {
    vi.setSystemTime(now);
    const res = await request(createApp()).post('/api/notify/run');
    expect(res.status).toBe(200);
    return overdueOnly(res.body);
  };

  it('마감일 전날 아침에 부르면 기한 지남 메일이 없다', async () => {
    expect(await run(new Date(2026, 11, 6, 9, 0))).toEqual([]);
  });

  it('마감일 당일 아침에 부르면 기한 지남 메일이 없다', async () => {
    expect(await run(new Date(2026, 11, 7, 9, 0))).toEqual([]);
  });

  it('마감일 다음 날 아침에 부르면 기한 지남 메일 1통', async () => {
    expect(await run(new Date(2026, 11, 8, 9, 0))).toEqual(['[기한 지남] 배포 점검']);
  });
});
