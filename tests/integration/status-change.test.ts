// 상태 변경 흐름의 API 통합 테스트.
// 근거: docs/design/시퀀스설계서.md SQ-003 (원본 docs/diagrams/시퀀스-SQ-003.mmd),
//       docs/design/인터페이스정의서.md IF-003 · IF-010 (다시 조회는 IF-002).
// 모듈을 대역으로 바꾸지 않는다 — 실제 앱(createApp)에 요청을 보내고, 메일은 mailer 의 outbox 로 확인한다.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server/app';
import { resetTasks } from '../../tasks/index';
import { clearOutbox, sentMails } from '../../notify/mailer';

const TEAM_MAIL = 'team-it@tomato.example';

describe('SQ-003 상태 변경 · 상태 변경 메일 발송', () => {
  let savedNotifyEnabled: string | undefined;
  let savedTeamMail: string | undefined;

  beforeEach(() => {
    // 테스트마다 저장소와 outbox 를 비운다 — 앞 테스트의 할 일 · 메일이 남지 않게.
    resetTasks();
    clearOutbox();
    // 환경 변수도 테스트마다 같은 값에서 시작한다. 셸에 있던 값은 afterEach 에서 되돌린다.
    savedNotifyEnabled = process.env.NOTIFY_ENABLED;
    savedTeamMail = process.env.TEAM_MAIL;
    delete process.env.NOTIFY_ENABLED;
    process.env.TEAM_MAIL = TEAM_MAIL;
  });

  afterEach(() => {
    restoreEnv('NOTIFY_ENABLED', savedNotifyEnabled);
    restoreEnv('TEAM_MAIL', savedTeamMail);
  });

  // 근거: SQ-003 정상 흐름 (else 성공 → opt 상태가 실제로 바뀜 → opt NOTIFY_ENABLED 가 false 가 아님 → 목록 다시 조회)
  //       IF-003 응답 200 { id, title, due?, status } · IF-010 받는 사람 TEAM_MAIL, 제목 머리 [상태 변경] · IF-002
  it('IT-001 상태를 바꾸면 200 으로 바뀐 할 일을 주고 상태 변경 메일 1통을 보내며 목록에도 바뀐 상태가 나온다', async () => {
    const app = createApp();
    const task = await createOne(app);

    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'doing' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: task.id, title: '보고서 쓰기', due: '2026-12-10', status: 'doing' });

    const mails = sentMails();
    expect(mails).toHaveLength(1);
    expect(mails[0].to).toBe(TEAM_MAIL);
    expect(mails[0].subject.startsWith('[상태 변경]')).toBe(true);

    const list = await request(app).get('/api/tasks');
    expect(list.status).toBe(200);
    expect(list.body).toEqual([{ id: task.id, title: '보고서 쓰기', due: '2026-12-10', status: 'doing' }]);
  });

  // 근거: SQ-003 alt 「상태가 todo · doing · done 이 아님」 · IF-003 오류 「그 밖의 상태 값이면 400 { error }」
  it('IT-002 상태가 todo · doing · done 이 아니면 400 { error } 이고 상태도 메일도 그대로다', async () => {
    const app = createApp();
    const task = await createOne(app);

    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'hold' });

    expect(res.status).toBe(400);
    expect(typeof res.body.error).toBe('string');
    expect(sentMails()).toHaveLength(0);

    const list = await request(app).get('/api/tasks');
    expect(list.body[0].status).toBe('todo');
  });

  // 근거: SQ-003 alt 「없는 할 일」 · IF-003 오류 「없는 할 일이면 400 { error }」
  it('IT-003 없는 할 일이면 400 { error } 이고 메일을 보내지 않는다', async () => {
    const app = createApp();
    await createOne(app);

    const res = await request(app).patch('/api/tasks/999/status').send({ status: 'doing' });

    expect(res.status).toBe(400);
    expect(typeof res.body.error).toBe('string');
    expect(sentMails()).toHaveLength(0);
  });

  // 근거: SQ-003 opt 「상태가 실제로 바뀜」을 타지 않는 쪽 · IF-003 「상태가 실제로 바뀌면 IF-010 으로 상태 변경 메일을 보낸다」
  it('IT-004 지금과 같은 상태로 바꾸면 200 이지만 메일을 보내지 않는다', async () => {
    const app = createApp();
    const task = await createOne(app);

    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'todo' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('todo');
    expect(sentMails()).toHaveLength(0);
  });

  // 근거: SQ-003 opt 「NOTIFY_ENABLED 가 false 가 아님」을 타지 않는 쪽 · IF-003 · IF-010
  it('IT-005 NOTIFY_ENABLED 가 false 면 상태는 바뀌어도 메일을 보내지 않는다', async () => {
    process.env.NOTIFY_ENABLED = 'false';
    const app = createApp();
    const task = await createOne(app);

    const res = await request(app).patch(`/api/tasks/${task.id}/status`).send({ status: 'done' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
    expect(sentMails()).toHaveLength(0);
  });
});

/** 시작 상태 — 할 일 1개(상태 todo)를 API 로 저장한다 */
async function createOne(app: ReturnType<typeof createApp>): Promise<{ id: number }> {
  const created = await request(app).post('/api/tasks').send({ title: '보고서 쓰기', due: '2026-12-10' });
  expect(created.status).toBe(201);
  return created.body;
}

function restoreEnv(key: string, value: string | undefined): void {
  if (value === undefined) {
    delete process.env[key];
  } else {
    process.env[key] = value;
  }
}
