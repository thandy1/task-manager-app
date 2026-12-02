import type { ReactNode } from 'react';
import type { Task } from '../api/client';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { formatDueDate, formatTimestamp } from '../utils/date';
import { statusLabels } from '../utils/labels';

type TaskDetailsModalProps = {
  task: Task;
  onClose: () => void;
};

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="wrap-break-word text-sm text-ink">{children}</dd>
    </div>
  );
}

/** Displays a task's saved fields and timestamps. */
export function TaskDetailsModal({ task, onClose }: TaskDetailsModalProps) {
  const { dialogRef, onKeyDown } = useModalAccessibility({ onClose });

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <section
        ref={dialogRef}
        aria-labelledby="task-details-title"
        aria-modal="true"
        className="my-auto w-full max-w-140 rounded-xl bg-white shadow-2xl"
        role="dialog"
        tabIndex={-1}
      >
        <header className="relative border-b border-line px-7 py-6">
          <h2 id="task-details-title" className="pr-10 text-2xl font-bold tracking-tight">
            {task.title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            className="absolute right-6 top-6 rounded px-2 py-1 text-muted transition-colors hover:bg-surface hover:text-ink"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <dl className="grid grid-cols-1 gap-5 px-7 py-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Detail label="Description">{task.description || 'No description'}</Detail>
          </div>
          <Detail label="Status">{statusLabels[task.status].toUpperCase()}</Detail>
          <Detail label="Priority">{task.priority}</Detail>
          <Detail label="Due Date">
            {task.dueDate ? formatDueDate(task.dueDate) : 'No due date'}
          </Detail>
          <Detail label="Created At">
            <time dateTime={task.createdAt}>{formatTimestamp(task.createdAt)}</time>
          </Detail>
          <Detail label="Updated At">
            <time dateTime={task.updatedAt}>{formatTimestamp(task.updatedAt)}</time>
          </Detail>
        </dl>

        <footer className="flex justify-end border-t border-line px-7 py-5">
          <button
            type="button"
            className="h-11 rounded-md border border-line bg-white px-4 text-sm font-semibold transition-colors hover:bg-surface"
            onClick={onClose}
          >
            Close
          </button>
        </footer>
      </section>
    </div>
  );
}
