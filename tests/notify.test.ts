import { beforeEach, describe, expect, it } from 'vitest';
import { buildOverdueNotices, clearOutbox, runDailyNotify, sentMails } from '../notify/index';
import { createTask, listTasks, resetTasks } from '../tasks/index';

describe('기한 지남 메일', () => {
  beforeEach(() => resetTasks());

  it('기한이 지난 할 일마다 메일 1통', () => {
    createTask({ title: '회의록 정리', due: '2026-12-01' });
    const mails = buildOverdueNotices(listTasks(), new Date(2026, 11, 7, 9, 0));
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe('[기한 지남] 회의록 정리');
  });
});

// 버그 due-today-overdue 재현 — 마감일 당일에는 「기한 지남」 메일을 만들지 않는다.
describe('기한 지남 메일 — 마감일 당일 경계', () => {
  beforeEach(() => {
    resetTasks();
    createTask({ title: '배포 점검', due: '2026-12-07' });
  });

  const subjects = (now: Date) => buildOverdueNotices(listTasks(), now).map((m) => m.subject);

  it('마감일 전날 아침에는 기한 지남 메일이 없다', () => {
    expect(subjects(new Date(2026, 11, 6, 9, 0))).toEqual([]);
  });

  it('마감일 당일 아침에는 기한 지남 메일이 없다', () => {
    expect(subjects(new Date(2026, 11, 7, 9, 0))).toEqual([]);
  });

  it('마감일 다음 날 아침에는 기한 지남 메일 1통', () => {
    expect(subjects(new Date(2026, 11, 8, 9, 0))).toEqual(['[기한 지남] 배포 점검']);
  });
});

// 버그 due-today-overdue 재현 — 일일 알림이 마감일 당일에 「기한 지남」 메일을 보내지 않는다.
// 당일의 [마감 알림] 메일은 이 버그와 별개(Q-11)라 여기서는 [기한 지남] 메일만 본다.
describe('일일 알림 실행 — 마감일 당일 경계', () => {
  beforeEach(() => {
    resetTasks();
    clearOutbox();
    createTask({ title: '배포 점검', due: '2026-12-07' });
  });

  const overdueSent = () => sentMails().map((m) => m.subject).filter((s) => s.startsWith('[기한 지남]'));

  it('마감일 전날 아침에 돌리면 기한 지남 메일을 보내지 않는다', () => {
    runDailyNotify(new Date(2026, 11, 6, 9, 0));
    expect(overdueSent()).toEqual([]);
  });

  it('마감일 당일 아침에 돌리면 기한 지남 메일을 보내지 않는다', () => {
    runDailyNotify(new Date(2026, 11, 7, 9, 0));
    expect(overdueSent()).toEqual([]);
  });

  it('마감일 다음 날 아침에 돌리면 기한 지남 메일 1통을 보낸다', () => {
    runDailyNotify(new Date(2026, 11, 8, 9, 0));
    expect(overdueSent()).toEqual(['[기한 지남] 배포 점검']);
  });
});
