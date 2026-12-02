import type { Task } from '../api/client';

/** User-facing labels for task statuses. */
export const statusLabels: Record<Task['status'], string> = {
  TODO: 'Todo',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};
