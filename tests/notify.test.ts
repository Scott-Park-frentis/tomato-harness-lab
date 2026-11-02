import { beforeEach, describe, expect, it } from 'vitest';
import { buildOverdueNotices } from '../notify/index';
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
