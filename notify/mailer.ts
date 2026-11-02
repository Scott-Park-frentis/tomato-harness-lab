// 사내 메일 서버로 보내는 대신, 실습에서는 보낸 메일을 outbox 에 쌓고 콘솔에 찍는다.
// 계정 값은 .env 의 MAIL_* 항목을 읽는다.

export interface Mail {
  to: string;
  subject: string;
  body: string;
}

const outbox: Mail[] = [];

export function mailConfig() {
  return {
    host: process.env.MAIL_HOST ?? 'localhost',
    user: process.env.MAIL_USER ?? '',
    to: process.env.TEAM_MAIL ?? 'team@tomato.example',
  };
}

export function sendMail(mail: Mail): void {
  outbox.push(mail);
  if (process.env.NODE_ENV !== 'test') {
    console.log(`[mail] ${mail.to} · ${mail.subject}`);
  }
}

export function sentMails(): Mail[] {
  return [...outbox];
}

export function clearOutbox(): void {
  outbox.length = 0;
}
