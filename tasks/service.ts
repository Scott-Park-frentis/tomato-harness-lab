import { notifyStatusChange } from "../notify/index";

export type Status = "todo" | "doing" | "done";

export interface Task {
  id: number;
  title: string;
  due?: string; // YYYY-MM-DD · 없으면 마감일 없음
  status: Status;
}

export class ValidationError extends Error {}

const STATUSES: readonly Status[] = ["todo", "doing", "done"];

let tasks: Task[] = [];
let nextId = 1;

/** 할 일 저장 */
export function createTask(input: { title: string; due?: string }): Task {
  const title = input.title;
  if (typeof title !== "string" || title.length < 1 || title.length > 100) {
    throw new ValidationError("제목은 1~100자여야 합니다");
  }
  const task: Task = { id: nextId++, title, due: input.due, status: "todo" };
  tasks.push(task);
  return task;
}

/** 상태 변경 */
export function updateStatus(id: number, status: Status): Task {
  if (!STATUSES.includes(status)) {
    throw new ValidationError(
      `상태는 ${STATUSES.join(" · ")} 중 하나여야 합니다`,
    );
  }
  const task = getTask(id);
  if (!task) {
    throw new ValidationError(`할 일 ${id} 이 없습니다`);
  }
  const before = task.status;
  task.status = status;
  if (before !== status) {
    notifyStatusChange(task, before);
  }
  return task;
}

export function getTask(id: number): Task | undefined {
  return tasks.find((t) => t.id === id);
}

/** 할 일 목록 — 저장한 순서대로 */
export function listTasks(): Task[] {
  return [...tasks];
}

/** 테스트 · 시드용 — 저장소를 비운다 */
export function resetTasks(): void {
  tasks = [];
  nextId = 1;
}
