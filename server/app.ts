import express, { type NextFunction, type Request, type Response } from 'express';
import { tasksRouter } from '../tasks/index';
import { notifyRouter } from '../notify/routes';
import { filesRouter } from '../files/index';
import { log } from './log';

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      log('INFO', `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
    });
    next();
  });

  app.use('/api/tasks', tasksRouter);
  app.use('/api/tasks', filesRouter);
  app.use('/api/notify', notifyRouter);

  app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
    log('ERROR', `${req.method} ${req.originalUrl} 처리 실패\n${err.stack ?? err.message}`);
    res.status(500).json({ error: '서버 오류' });
  });

  return app;
}
