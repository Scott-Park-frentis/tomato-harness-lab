import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app';
import { resetTasks } from '../tasks/index';

describe('할 일 API', () => {
  beforeEach(() => resetTasks());

  it('POST /api/tasks 로 저장하고 GET 으로 본다', async () => {
    const app = createApp();
    const created = await request(app).post('/api/tasks').send({ title: '보고서 쓰기', due: '2026-12-10' });
    expect(created.status).toBe(201);
    const list = await request(app).get('/api/tasks');
    expect(list.body.map((t: { title: string }) => t.title)).toContain('보고서 쓰기');
  });

  it('없는 상태 값이면 400', async () => {
    const app = createApp();
    const created = await request(app).post('/api/tasks').send({ title: '보고서 쓰기', due: '2026-12-10' });
    const res = await request(app).patch(`/api/tasks/${created.body.id}/status`).send({ status: 'paused' });
    expect(res.status).toBe(400);
  });
});
