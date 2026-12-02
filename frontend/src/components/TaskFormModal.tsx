import { useState, type FormEvent } from 'react';
import { ApiError, type CreateTaskRequest, type Task } from '../api/client';
import { useModalAccessibility } from '../hooks/useModalAccessibility';
import { statusLabels } from '../utils/labels';

type FormState = {
  title: string;
  description: string;
  status: Task['status'];
  priority: Task['priority'];
  dueDate: string;
};

type FormField = keyof FormState;

type TaskFormModalProps = {
  task: Task | null;
  defaultPriority: Task['priority'];
  onClose: () => void;
  onSubmit: (values: CreateTaskRequest) => Promise<void>;
};

const fieldLabels: Record<FormField, string> = {
  title: 'Title',
  description: 'Description',
  status: 'Status',
  priority: 'Priority',
  dueDate: 'Due Date',
};

function isFormField(field: string): field is FormField {
  return field in fieldLabels;
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Renders the Add or Edit task form and its API validation messages. */
export function TaskFormModal({ task, defaultPriority, onClose, onSubmit }: TaskFormModalProps) {
  const [form, setForm] = useState<FormState>(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'TODO',
    priority: task?.priority ?? defaultPriority,
    dueDate: task?.dueDate ?? '',
  }));
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FormField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { dialogRef, onKeyDown } = useModalAccessibility({
    onClose,
    closeLocked: saving,
  });

  function updateField<K extends FormField>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setFormError(null);

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim() || null,
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || null,
      });
    } catch (caught) {
      if (caught instanceof ApiError) {
        const nextFieldErrors: Partial<Record<FormField, string>> = {};
        let hasUnmappedDetail = false;

        for (const detail of caught.details ?? []) {
          if (isFormField(detail.field)) {
            nextFieldErrors[detail.field] = detail.message;
          } else {
            hasUnmappedDetail = true;
          }
        }

        setFieldErrors(nextFieldErrors);
        setFormError(caught.details?.length && !hasUnmappedDetail ? null : caught.message);
      } else {
        setFormError(caught instanceof Error ? caught.message : 'Could not save the task.');
      }
    } finally {
      setSaving(false);
    }
  }

  function fieldError(field: FormField) {
    const message = fieldErrors[field];
    return message ? (
      <p id={`${field}-error`} className="mt-1 text-sm text-danger">
        {message}
      </p>
    ) : null;
  }

  const inputClassName = 'mt-2 h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
      onKeyDown={onKeyDown}
    >
      <section
        ref={dialogRef}
        aria-labelledby="task-form-title"
        aria-modal="true"
        className="my-auto w-full max-w-140 overflow-hidden rounded-xl bg-white shadow-2xl"
        role="dialog"
        tabIndex={-1}
      >
        <header className="relative px-7 pb-2 pt-6">
          <h2 id="task-form-title" className="text-2xl font-bold tracking-tight">
            {task ? 'Edit task' : 'Add task'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {task ? 'Update the details of your task.' : 'Add a task and keep your work moving.'}
          </p>
          <button
            type="button"
            aria-label="Close"
            className="absolute right-6 top-6 rounded p-1 text-muted transition-colors hover:bg-surface hover:text-ink"
            disabled={saving}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-7 py-5">
            {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}

            <div>
              <label htmlFor="task-title" className="text-sm font-semibold">
                Title <span className="text-danger">*</span>
              </label>
              <input
                id="task-title"
                name="title"
                type="text"
                required
                maxLength={255}
                data-modal-initial-focus
                placeholder="Enter task title"
                className={inputClassName}
                value={form.title}
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={fieldErrors.title ? 'title-error' : undefined}
                onChange={(event) => updateField('title', event.target.value)}
              />
              {fieldError('title')}
            </div>

            <div>
              <label htmlFor="task-description" className="text-sm font-semibold">
                Description <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="task-description"
                name="description"
                maxLength={5000}
                rows={4}
                placeholder="Add a description..."
                className="mt-2 min-h-25 w-full resize-y rounded-md border border-line bg-white px-3 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
                value={form.description}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={fieldErrors.description ? 'description-error' : undefined}
                onChange={(event) => updateField('description', event.target.value)}
              />
              {fieldError('description')}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="task-status" className="text-sm font-semibold">Status</label>
                <select
                  id="task-status"
                  name="status"
                  className={inputClassName}
                  value={form.status}
                  aria-invalid={Boolean(fieldErrors.status)}
                  aria-describedby={fieldErrors.status ? 'status-error' : undefined}
                  onChange={(event) => updateField('status', event.target.value as Task['status'])}
                >
                  <option value="TODO">{statusLabels.TODO.toUpperCase()}</option>
                  <option value="IN_PROGRESS">{statusLabels.IN_PROGRESS.toUpperCase()}</option>
                  <option value="DONE">{statusLabels.DONE.toUpperCase()}</option>
                </select>
                {fieldError('status')}
              </div>

              <div>
                <label htmlFor="task-priority" className="text-sm font-semibold">Priority</label>
                <select
                  id="task-priority"
                  name="priority"
                  className={inputClassName}
                  value={form.priority}
                  aria-invalid={Boolean(fieldErrors.priority)}
                  aria-describedby={fieldErrors.priority ? 'priority-error' : undefined}
                  onChange={(event) => updateField('priority', event.target.value as Task['priority'])}
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
                {fieldError('priority')}
              </div>
            </div>

            <div>
              <label htmlFor="task-due-date" className="text-sm font-semibold">
                Due Date <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="task-due-date"
                name="dueDate"
                type="date"
                className={inputClassName}
                value={form.dueDate}
                aria-invalid={Boolean(fieldErrors.dueDate)}
                aria-describedby={fieldErrors.dueDate ? 'dueDate-error' : undefined}
                onChange={(event) => updateField('dueDate', event.target.value)}
              />
              {fieldError('dueDate')}
            </div>
          </div>

          <footer className="flex justify-end gap-3 border-t border-line px-7 py-5">
            <button
              type="button"
              className="h-11 rounded-md border border-line bg-white px-4 text-sm font-semibold transition-colors hover:bg-surface"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 rounded-md bg-brand px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
            >
              {saving ? 'Saving…' : task ? 'Update' : 'Create'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
