// 할 일 등록 · 상태 변경 인수 테스트.
// 근거: docs/tests/인수기준.md — 인수 기준 1행마다 테스트 1개, 이름 앞의 AT-nnn 이 인수ID 다.
// 실제 앱(createApp)에 API 요청을 보내 사용자가 보는 결과(응답 · 목록)로 확인한다.
import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server/app';
import { resetTasks } from '../../tasks/index';
import { clearOutbox } from '../../notify/mailer';

type App = ReturnType<typeof createApp>;

describe('인수 기준 — 할 일 등록 · 상태 변경', () => {
  let app: App;

  beforeEach(() => {
    // Given 의 「게시판에 할 일이 하나도 없다」에서 시작한다. 상태 변경이 쌓는 메일도 비운다.
    resetTasks();
    clearOutbox();
    app = createApp();
  });

  describe('정상 시나리오', () => {
    // 관련 요구사항: REQ-F-010
    it('AT-001 제목과 마감일을 넣어 등록하면 201 과 상태 todo 로 등록되고 목록에 나온다', async () => {
      const res = await request(app).post('/api/tasks').send({ title: '보고서 쓰기', due: '2026-12-10' });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('보고서 쓰기');
      expect(res.body.due).toBe('2026-12-10');
      expect(res.body.status).toBe('todo');
      const list = await listOf(app);
      expect(list).toHaveLength(1);
      expect(list[0].title).toBe('보고서 쓰기');
    });

    // 관련 요구사항: REQ-F-010
    it('AT-002 마감일 없이 등록하면 201 로 등록되고 목록에 나온다', async () => {
      const res = await request(app).post('/api/tasks').send({ title: '회의실 예약' });

      expect(res.status).toBe(201);
      const list = await listOf(app);
      expect(list).toHaveLength(1);
      expect(list[0].title).toBe('회의실 예약');
    });

    // 관련 요구사항: REQ-F-010
    it('AT-003 제목 1자로 등록하면 201 로 등록되고 목록에 나온다', async () => {
      const res = await request(app).post('/api/tasks').send({ title: '가', due: '2026-12-10' });

      expect(res.status).toBe(201);
      const list = await listOf(app);
      expect(list).toHaveLength(1);
      expect(list[0].title).toBe('가');
    });

    // 관련 요구사항: REQ-F-010
    it('AT-004 제목 100자로 등록하면 201 로 등록되고 목록에 100자 제목 그대로 나온다', async () => {
      const title = '가'.repeat(100);

      const res = await request(app).post('/api/tasks').send({ title, due: '2026-12-10' });

      expect(res.status).toBe(201);
      const list = await listOf(app);
      expect(list).toHaveLength(1);
      expect(list[0].title).toBe(title);
    });

    // 관련 요구사항: REQ-F-009
    it('AT-005 할 일을 doing 으로 바꾸면 200 과 진행 중 상태가 응답과 목록에 나온다', async () => {
      const id = await registerOne(app);

      const res = await request(app).patch(`/api/tasks/${id}/status`).send({ status: 'doing' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('doing');
      expect((await listOf(app))[0].status).toBe('doing');
    });

    // 관련 요구사항: REQ-F-009
    it('AT-006 할 일을 done 으로 바꾸면 200 과 완료 상태가 응답과 목록에 나온다', async () => {
      const id = await registerOne(app);

      const res = await request(app).patch(`/api/tasks/${id}/status`).send({ status: 'done' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('done');
      expect((await listOf(app))[0].status).toBe('done');
    });

    // 관련 요구사항: REQ-F-009
    it('AT-007 진행 중인 할 일을 todo 로 되돌리면 200 과 할 일 상태가 응답과 목록에 나온다', async () => {
      const id = await registerOne(app);
      await request(app).patch(`/api/tasks/${id}/status`).send({ status: 'doing' });

      const res = await request(app).patch(`/api/tasks/${id}/status`).send({ status: 'todo' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('todo');
      expect((await listOf(app))[0].status).toBe('todo');
    });
  });

  describe('거부 시나리오', () => {
    // 관련 요구사항: REQ-F-010
    it('AT-008 빈 제목으로 등록하면 400 과 오류 안내를 받고 목록은 비어 있다', async () => {
      const res = await request(app).post('/api/tasks').send({ title: '', due: '2026-12-10' });

      expectRejected(res);
      expect(await listOf(app)).toHaveLength(0);
    });

    // 관련 요구사항: REQ-F-010
    it('AT-009 제목 101자로 등록하면 400 과 오류 안내를 받고 목록은 비어 있다', async () => {
      const res = await request(app).post('/api/tasks').send({ title: '가'.repeat(101), due: '2026-12-10' });

      expectRejected(res);
      expect(await listOf(app)).toHaveLength(0);
    });

    // 관련 요구사항: REQ-F-010
    it('AT-010 제목 없이 등록하면 400 과 오류 안내를 받고 목록은 비어 있다', async () => {
      const res = await request(app).post('/api/tasks').send({ due: '2026-12-10' });

      expectRejected(res);
      expect(await listOf(app)).toHaveLength(0);
    });

    // 관련 요구사항: REQ-F-009
    it('AT-011 3개에 없는 상태 hold 로 바꾸면 400 과 오류 안내를 받고 상태는 todo 그대로다', async () => {
      const id = await registerOne(app);

      const res = await request(app).patch(`/api/tasks/${id}/status`).send({ status: 'hold' });

      expectRejected(res);
      expect((await listOf(app))[0].status).toBe('todo');
    });

    // 관련 요구사항: REQ-F-009
    it('AT-012 없는 999번 할 일의 상태를 바꾸면 400 과 오류 안내를 받고 있던 할 일은 todo 그대로다', async () => {
      await registerOne(app);

      const res = await request(app).patch('/api/tasks/999/status').send({ status: 'doing' });

      expectRejected(res);
      const list = await listOf(app);
      expect(list).toHaveLength(1);
      expect(list[0].status).toBe('todo');
    });
  });
});

/** Given — 상태가 「할 일」인 할 일 1건을 등록하고 그 번호를 준다 */
async function registerOne(app: App): Promise<number> {
  const res = await request(app).post('/api/tasks').send({ title: '보고서 쓰기', due: '2026-12-10' });
  expect(res.status).toBe(201);
  return res.body.id;
}

/** 사용자가 보는 목록 */
async function listOf(app: App): Promise<{ title: string; status: string }[]> {
  const res = await request(app).get('/api/tasks');
  expect(res.status).toBe(200);
  return res.body;
}

/** 거부 응답(400)과 오류 안내 — 안내 문구는 근거 문서에 없어 「글이 있다」까지만 본다(인수기준 AQ-03) */
function expectRejected(res: { status: number; body: { error?: unknown } }): void {
  expect(res.status).toBe(400);
  expect(typeof res.body.error).toBe('string');
  expect(res.body.error).not.toBe('');
}
