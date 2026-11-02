import { loadEnv } from './env';
import { createApp } from './app';
import { seed } from './seed';

loadEnv();
seed();

const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, () => {
  console.log(`할 일 게시판 API — http://localhost:${port}/api/tasks`);
});
