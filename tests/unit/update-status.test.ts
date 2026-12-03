import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clearOutbox, sentMails } from '../../notify/index';
import { createTask, getTask, resetTasks, updateStatus, ValidationError, type Status } from '../../tasks/index';

// 케이스 표: docs/tests/update-status.md (UT-016 ~ UT-023)
describe('updateStatus — 상태 변경', () => {
  let savedNotifyEnabled: string | undefined;

  // 행마다의 시작 상태 — 할 일 1개(id 1, 상태 todo)를 저장하고, outbox 를 비우고, NOTIFY_ENABLED 는 설정하지 않는다.
  beforeEach(() => {
    savedNotifyEnabled = process.env.NOTIFY_ENABLED;
    delete process.env.NOTIFY_ENABLED;
    resetTasks();
    clearOutbox();
    createTask({ title: '장보기', due: '2026-12-10' });
  });

  // 테스트가 지운 환경 변수를 원래대로 돌려놓는다.
  afterEach(() => {
    if (savedNotifyEnabled === undefined) {
      delete process.env.NOTIFY_ENABLED;
    } else {
      process.env.NOTIFY_ENABLED = savedNotifyEnabled;
    }
  });

  // 근거: 「상태는 todo(할 일) · doing(진행 중) · done(완료) 3개다.」
  it("UT-016 상태를 'todo' 로 바꾸면 반환값의 status 가 'todo' 다", () => {
    const task = updateStatus(1, 'todo');
    expect(task.status).toBe('todo');
  });

  // 근거: 「상태는 todo(할 일) · doing(진행 중) · done(완료) 3개다.」
  it("UT-017 상태를 'doing' 으로 바꾸면 반환값의 status 가 'doing' 이다", () => {
    const task = updateStatus(1, 'doing');
    expect(task.status).toBe('doing');
  });

  // 근거: 「상태는 todo(할 일) · doing(진행 중) · done(완료) 3개다.」
  it("UT-018 상태를 'done' 으로 바꾸면 반환값의 status 가 'done' 이다", () => {
    const task = updateStatus(1, 'done');
    expect(task.status).toBe('done');
  });

  // 근거: 특성화 — tasks/service.ts:32
  it("UT-019 목록에 없는 상태 'hold' 는 ValidationError 이고 저장된 status 는 'todo' 그대로다 (특성화)", () => {
    expect(() => updateStatus(1, 'hold' as Status)).toThrow(ValidationError);
    expect(getTask(1)?.status).toBe('todo');
  });

  // 근거: 특성화 — tasks/service.ts:36
  it("UT-020 없는 id 999 의 상태를 'doing' 으로 바꾸면 ValidationError 다 (특성화)", () => {
    expect(() => updateStatus(999, 'doing')).toThrow(ValidationError);
  });

  // 근거: 특성화 — tasks/service.ts:41
  it("UT-021 todo 인 할 일을 'doing' 으로 바꾸면 메일 1통을 보낸다 (특성화)", () => {
    updateStatus(1, 'doing');
    expect(sentMails()).toHaveLength(1);
  });

  // 근거: 특성화 — tasks/service.ts:41
  it("UT-022 todo 인 할 일을 같은 'todo' 로 바꾸면 메일을 보내지 않는다 (특성화)", () => {
    updateStatus(1, 'todo');
    expect(sentMails()).toHaveLength(0);
  });

  // 근거: 특성화 — tasks/service.ts:40
  it("UT-023 'done' 으로 바꾼 뒤 'todo' 로 되돌리면 반환값의 status 가 'todo' 다 (특성화)", () => {
    updateStatus(1, 'done');
    const task = updateStatus(1, 'todo');
    expect(task.status).toBe('todo');
  });
});
