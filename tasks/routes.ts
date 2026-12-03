import { Router } from 'express';
import { createTask, listTasks, updateStatus, ValidationError, type Status } from './service';

export const tasksRouter = Router();

tasksRouter.get('/', (_req, res) => {
  res.json(listTasks());
});

tasksRouter.post('/', (req, res) => {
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
