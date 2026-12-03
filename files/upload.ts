import fs from 'node:fs';
import path from 'node:path';

export interface Attachment {
  taskId: number;
  filename: string;
  size: number;
  storedAt: string;
}

// 저장 경로는 환경 변수로 받는다. 폴더는 배포 스크립트가 만든다.
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.join('storage', 'attachments');

const attachments: Attachment[] = [];

/** 첨부파일 저장 — 본문은 base64 문자열로 받는다 */
export function saveAttachment(taskId: number, filename: string, contentBase64: string): Attachment {
  const data = Buffer.from(contentBase64, 'base64');
  const storedAt = path.join(UPLOAD_DIR, `${taskId}-${path.basename(filename)}`);
  fs.writeFileSync(storedAt, data);
  const attachment = { taskId, filename, size: data.length, storedAt };
  attachments.push(attachment);
  return attachment;
}

export function listAttachments(taskId: number): Attachment[] {
  return attachments.filter((a) => a.taskId === taskId);
}
