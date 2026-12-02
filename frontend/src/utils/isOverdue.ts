import type { Task } from '../api/client';

/** Returns whether a task's due date precedes today while the task is unfinished. */
export function isOverdue(
  dueDate: string | null,
  status: Task['status'],
  today: string,
): boolean {
  return dueDate !== null && status !== 'DONE' && dueDate < today;
}
