import { beforeEach, describe, expect, it } from 'vitest';
import { createTask, listTasks, resetTasks, ValidationError } from '../../tasks/index';

// 케이스 표: docs/tests/create-task.md
// 입력에 적지 않은 값은 유효 대표값이다 — 제목 '장보기', 마감일 '2026-12-10'.
// 「거절」은 ValidationError 를 던지고 listTasks() 가 0건인 것이다.
describe('createTask — 할 일 저장', () => {
  beforeEach(() => resetTasks());

  // 「제목은 1~100자다.」
  it("UT-001 제목 '가' 50자는 저장되고 반환값의 title 이 입력과 같으며 목록이 1건이다", () => {
    const title = '가'.repeat(50);
    const task = createTask({ title, due: '2026-12-10' });
    expect(task.title).toBe(title);
    expect(listTasks()).toHaveLength(1);
  });

  // 「빈 제목과 101자 이상인 제목은 저장하지 않는다.」
  it("UT-002 제목 '' (0자)는 ValidationError 로 거절되고 목록이 0건이다", () => {
    expect(() => createTask({ title: '', due: '2026-12-10' })).toThrow(ValidationError);
    expect(listTasks()).toHaveLength(0);
  });

  // 「빈 제목과 101자 이상인 제목은 저장하지 않는다.」
  it("UT-003 제목 '가' 150자는 ValidationError 로 거절되고 목록이 0건이다", () => {
    expect(() => createTask({ title: '가'.repeat(150), due: '2026-12-10' })).toThrow(ValidationError);
    expect(listTasks()).toHaveLength(0);
  });

  // 「제목은 1~100자다.」
  it("UT-004 제목 '가' 1자는 저장되고 목록이 1건이다", () => {
    createTask({ title: '가'.repeat(1), due: '2026-12-10' });
    expect(listTasks()).toHaveLength(1);
  });

  // 「제목은 1~100자다.」
  it("UT-005 제목 '가' 2자는 저장되고 목록이 1건이다", () => {
    createTask({ title: '가'.repeat(2), due: '2026-12-10' });
    expect(listTasks()).toHaveLength(1);
  });

  // 「제목은 1~100자다.」
  it("UT-006 제목 '가' 99자는 저장되고 목록이 1건이다", () => {
    createTask({ title: '가'.repeat(99), due: '2026-12-10' });
    expect(listTasks()).toHaveLength(1);
  });

  // 「제목은 1~100자다.」
  it("UT-007 제목 '가' 100자는 저장되고 목록이 1건이다", () => {
    createTask({ title: '가'.repeat(100), due: '2026-12-10' });
    expect(listTasks()).toHaveLength(1);
  });

  // 「빈 제목과 101자 이상인 제목은 저장하지 않는다.」
  it("UT-008 제목 '가' 101자는 ValidationError 로 거절되고 목록이 0건이다", () => {
    expect(() => createTask({ title: '가'.repeat(101), due: '2026-12-10' })).toThrow(ValidationError);
    expect(listTasks()).toHaveLength(0);
  });

  // 특성화 — tasks/service.ts:22
  it('UT-009 제목 없이 마감일만 넘기면 ValidationError 로 거절되고 목록이 0건이다 (특성화)', () => {
    // 제목 없음을 그대로 넘기려고 타입만 우회한다
    const input = { due: '2026-12-10' } as unknown as { title: string; due?: string };
    expect(() => createTask(input)).toThrow(ValidationError);
    expect(listTasks()).toHaveLength(0);
  });

  // 특성화 — tasks/service.ts:22
  it("UT-010 제목 '   ' (공백 3자)는 저장되고 반환값의 title 이 '   ' 그대로다 (특성화)", () => {
    const task = createTask({ title: '   ', due: '2026-12-10' });
    expect(task.title).toBe('   ');
  });

  // 특성화 — tasks/service.ts:22
  it("UT-011 제목 '😀' 51개(length 102)는 ValidationError 로 거절되고 목록이 0건이다 (특성화)", () => {
    expect(() => createTask({ title: '😀'.repeat(51), due: '2026-12-10' })).toThrow(ValidationError);
    expect(listTasks()).toHaveLength(0);
  });

  // 「마감일은 YYYY-MM-DD 로 저장한다.」
  it("UT-012 마감일 '2026-12-10' 은 저장되고 반환값의 due 가 '2026-12-10' 이다", () => {
    const task = createTask({ title: '장보기', due: '2026-12-10' });
    expect(task.due).toBe('2026-12-10');
  });

  // 특성화 — tasks/service.ts:25
  it('UT-013 마감일 없이 제목만 넘기면 저장되고 반환값의 due 가 undefined 다 (특성화)', () => {
    const task = createTask({ title: '장보기' });
    expect(task.due).toBeUndefined();
  });

  // 특성화 — tasks/service.ts:25
  it("UT-014 마감일 '2026/12/10' 은 저장되고 반환값의 due 가 '2026/12/10' 그대로다 (특성화)", () => {
    const task = createTask({ title: '장보기', due: '2026/12/10' });
    expect(task.due).toBe('2026/12/10');
  });

  // 특성화 — tasks/service.ts:25
  it("UT-015 마감일 '2026-02-30' 은 저장되고 반환값의 due 가 '2026-02-30' 그대로다 (특성화)", () => {
    const task = createTask({ title: '장보기', due: '2026-02-30' });
    expect(task.due).toBe('2026-02-30');
  });
});
