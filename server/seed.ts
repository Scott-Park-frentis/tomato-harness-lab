import { addDaysString } from './dates';
import { createTask, updateStatus } from '../tasks/index';

/** 화면에서 바로 볼 수 있게 오늘 기준 예시 할 일을 넣는다 */
export function seed(now: Date = new Date()): void {
  createTask({ title: '분기 보고서 초안', due: addDaysString(now, 5) });
  createTask({ title: '팀 위키 목차 정리' });
  createTask({ title: '고객 문의 답변', due: addDaysString(now, 1) });
  createTask({ title: '주간 회의록 정리', due: addDaysString(now, -1) });
  createTask({ title: '배포 체크리스트 점검', due: addDaysString(now, 0) });
  const done = createTask({ title: '신규 입사자 계정 발급', due: addDaysString(now, -2) });
  updateStatus(done.id, 'done');
}
