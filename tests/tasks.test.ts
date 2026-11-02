import { beforeEach, describe, expect, it } from 'vitest';
import { createTask, listTasks, resetTasks, updateStatus } from '../tasks/index';

describe('할 일', () => {
  beforeEach(() => resetTasks());

  it('할 일을 저장하면 목록에 나온다', () => {
    createTask({ title: '장보기', due: '2026-12-10' });
    expect(listTasks()).toHaveLength(1);
  });

  it('새 할 일의 상태는 todo 다', () => {
    const task = createTask({ title: '장보기', due: '2026-12-10' });
    expect(task.status).toBe('todo');
  });

  it('상태를 doing 으로 바꿀 수 있다', () => {
    const task = createTask({ title: '장보기', due: '2026-12-10' });
    expect(updateStatus(task.id, 'doing').status).toBe('doing');
  });
});
