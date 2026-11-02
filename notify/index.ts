import { daysUntilDue, isOverdue, listTasks, toDateString, type Task } from '../tasks/index';
import { mailConfig, sendMail, type Mail } from './mailer';

export { sentMails, clearOutbox } from './mailer';

// 마감 알림은 마감 하루 전에 보낸다.
const REMIND_BEFORE_DAYS = 1;

/** 알림을 끄려면 .env 에서 NOTIFY_ENABLED=false */
export function notifyEnabled(): boolean {
  return process.env.NOTIFY_ENABLED !== 'false';
}

/** 오늘 마감 알림을 보낼 할 일인가 */
export function shouldRemind(task: Task, now: Date): boolean {
  if (task.status === 'done' || !task.due) return false;
  const left = daysUntilDue(task.due, now);
  return left < REMIND_BEFORE_DAYS && left >= 0;
}

/** 마감 알림 메일 */
export function buildDueReminders(tasks: Task[], now: Date): Mail[] {
  const { to } = mailConfig();
  return tasks
    .filter((t) => shouldRemind(t, now))
    .map((t) => ({
      to,
      subject: `[마감 알림] ${t.title}`,
      body: `「${t.title}」 의 마감일은 ${t.due} 입니다.`,
    }));
}

/** 「기한 지남」 메일 — 목록 화면의 「기한 지남」 표시와 같은 판정을 쓴다 */
export function buildOverdueNotices(tasks: Task[], now: Date): Mail[] {
  const { to } = mailConfig();
  return tasks
    .filter((t) => t.status !== 'done' && !!t.due && isOverdue(t.due, now))
    .map((t) => ({
      to,
      subject: `[기한 지남] ${t.title}`,
      body: `「${t.title}」 의 마감일 ${t.due} 이 지났습니다.`,
    }));
}

/** 매일 아침 1번 — 마감 알림 + 기한 지남 메일을 보낸다 */
export function runDailyNotify(now: Date = new Date()): Mail[] {
  if (!notifyEnabled()) return [];
  const tasks = listTasks();
  const mails = [...buildDueReminders(tasks, now), ...buildOverdueNotices(tasks, now)];
  mails.forEach(sendMail);
  console.log(`[notify] ${toDateString(now)} 메일 ${mails.length}통`);
  return mails;
}

/** 할 일 상태가 바뀌면 팀에 알린다 (tasks 가 호출) */
export function notifyStatusChange(task: Task, before: string): void {
  if (!notifyEnabled()) return;
  const { to } = mailConfig();
  sendMail({
    to,
    subject: `[상태 변경] ${task.title}`,
    body: `「${task.title}」 ${before} → ${task.status}`,
  });
}
