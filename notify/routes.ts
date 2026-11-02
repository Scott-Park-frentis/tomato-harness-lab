import { Router } from 'express';
import { buildDueReminders, buildOverdueNotices, runDailyNotify } from './index';
import { listTasks, parseDate } from '../tasks/index';

export const notifyRouter = Router();

/** 보내지 않고 미리 보기 — ?date=YYYY-MM-DD 로 그날 아침 기준 */
notifyRouter.get('/preview', (req, res) => {
  const now = typeof req.query.date === 'string' ? parseDate(req.query.date) : new Date();
  now.setHours(9, 0, 0, 0);
  const tasks = listTasks();
  res.json({
    reminders: buildDueReminders(tasks, now),
    overdue: buildOverdueNotices(tasks, now),
  });
});

/** 지금 보내기 (원래는 매일 아침 스케줄러가 호출) */
notifyRouter.post('/run', (_req, res) => {
  res.json(runDailyNotify());
});
