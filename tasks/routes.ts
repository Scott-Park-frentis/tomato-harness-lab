import { Router } from 'express';
import { createTask, listTasks, updateStatus, ValidationError, type Status } from './service';

export const tasksRouter = Router();

const TITLE_MAX = 100;

tasksRouter.get('/', (_req, res) => {
  res.json(listTasks());
});

tasksRouter.post('/', (req, res) => {
  // 서비스까지 가기 전에 라우터에서 먼저 거른다
  if (typeof req.body?.title !== 'string' || req.body.title.length >= TITLE_MAX) {
    res.status(400).json({ error: `제목은 1~${TITLE_MAX}자여야 합니다` });
    return;
  }
  const { title, due } = req.body ?? {};
  try {
    res.status(201).json(createTask({ title, due }));
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    throw err;
  }
});

tasksRouter.patch('/:id/status', (req, res) => {
  const status = req.body?.status as Status;
  try {
    res.json(updateStatus(Number(req.params.id), status));
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    throw err;
  }
});
