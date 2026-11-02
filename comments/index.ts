import { getTask } from '../tasks/index';

export interface Comment {
  id: number;
  taskId: number;
  author: string;
  body: string;
}

const comments: Comment[] = [];

/** 할 일에 댓글을 단다 */
export function addComment(taskId: number, author: string, body: string): Comment {
  if (!getTask(taskId)) {
    throw new Error(`할 일 ${taskId} 이 없습니다`);
  }
  const comment: Comment = { id: comments.length + 1, taskId, author, body };
  comments.push(comment);
  return comment;
}

export function listComments(taskId: number): Comment[] {
  return comments.filter((c) => c.taskId === taskId);
}
