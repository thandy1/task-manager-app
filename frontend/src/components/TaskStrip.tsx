import type { Task } from '../api/client';
import { formatDueDate, localToday } from '../utils/date';
import { isOverdue } from '../utils/isOverdue';
import { statusLabels } from '../utils/labels';

type TaskStripProps = {
  task: Task;
  onOpenTask?: (task: Task) => void;
  onEditTask?: (task: Task) => void;
  onDeleteTask?: (task: Task) => void;
};

const statusClasses: Record<Task['status'], string> = {
  TODO: 'bg-status-todo-soft text-status-todo',
  IN_PROGRESS: 'bg-status-in-progress-soft text-status-in-progress',
  DONE: 'bg-status-done-soft text-status-done',
};

const priorityClasses: Record<Task['priority'], string> = {
  LOW: 'bg-brand',
  MEDIUM: 'bg-edit',
  HIGH: 'bg-danger',
};

const priorityLetter: Record<Task['priority'], string> = {
  LOW: 'L',
  MEDIUM: 'M',
  HIGH: 'H',
};

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 shrink-0">
      <path d="M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
      <path d="m14 5 5 5M4 20l4.2-.9L19 8.3 15.7 5 4.9 15.8 4 20Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Renders a task's title and status indicators with row actions. */
export function TaskStrip({ task, onOpenTask, onEditTask, onDeleteTask }: TaskStripProps) {
  const overdue = isOverdue(task.dueDate, task.status, localToday());

  return (
    <article className="group relative flex min-h-23 cursor-pointer items-center gap-6 rounded-lg border border-line bg-white px-6 py-4 transition-colors hover:bg-line/40">
      <button
        type="button"
        aria-label={`View task: ${task.title}`}
        className="absolute inset-0 z-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        onClick={() => onOpenTask?.(task)}
      />
      <div className="pointer-events-none relative z-10 flex min-w-0 flex-1 items-center gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="truncate text-base font-semibold">{task.title}</p>
          {task.description?.trim() && (
            <p className="truncate text-sm text-muted">{task.description}</p>
          )}
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-medium ${statusClasses[task.status]}`}>
          {statusLabels[task.status].toUpperCase()}
        </span>
        <span
          aria-label={`${task.priority} priority`}
          className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${priorityClasses[task.priority]}`}
        >
          {priorityLetter[task.priority]}
        </span>
        {task.dueDate && (
          <span className={`flex shrink-0 items-center gap-2 text-sm ${overdue ? 'text-danger' : 'text-muted'}`}>
            <CalendarIcon />
            {formatDueDate(task.dueDate)}
          </span>
        )}
      </div>
      <div className="pointer-events-none relative z-10 flex shrink-0 gap-2 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <button
          type="button"
          aria-label={`Edit ${task.title}`}
          className="flex size-8 items-center justify-center rounded-md bg-edit text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          onClick={() => onEditTask?.(task)}
        >
          <EditIcon />
        </button>
        <button
          type="button"
          aria-label={`Delete ${task.title}`}
          className="flex size-8 items-center justify-center rounded-md bg-danger text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          onClick={() => onDeleteTask?.(task)}
        >
          <DeleteIcon />
        </button>
      </div>
    </article>
  );
}
