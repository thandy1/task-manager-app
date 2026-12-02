import { useState } from 'react';
import { useModalAccessibility } from '../hooks/useModalAccessibility';

type ConfirmationModalProps = {
  mode: 'delete' | 'clear';
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Confirms deletion of one task or all tasks and reports API failures. */
export function ConfirmationModal({ mode, onCancel, onConfirm }: ConfirmationModalProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isClear = mode === 'clear';
  const { dialogRef, onKeyDown } = useModalAccessibility({
    onClose: onCancel,
    closeLocked: saving,
  });

  async function confirm() {
    setSaving(true);
    setError(null);

    try {
      await onConfirm();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete the task.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onCancel();
      }}
      onKeyDown={onKeyDown}
    >
      <section
        ref={dialogRef}
        aria-labelledby="confirmation-title"
        aria-modal="true"
        className="my-auto w-full max-w-120 rounded-xl bg-white p-7 shadow-2xl"
        role="dialog"
        tabIndex={-1}
      >
        <span className="mb-5 flex size-11 items-center justify-center rounded-full bg-danger/10 text-danger">
          <TrashIcon />
        </span>
        <h2 id="confirmation-title" className="text-2xl font-bold tracking-tight">
          {isClear ? 'Delete all tasks?' : 'Delete task?'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {isClear
            ? 'Are you sure you want to delete all tasks? This action cannot be undone.'
            : 'Are you sure you want to delete this task? This action cannot be undone.'}
        </p>
        {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
        <footer className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className="h-11 rounded-md border border-line bg-white px-4 text-sm font-semibold transition-colors hover:bg-surface"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-11 rounded-md bg-danger px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={saving}
            onClick={() => void confirm()}
          >
            {saving ? 'Deleting…' : isClear ? 'Delete All' : 'Delete'}
          </button>
        </footer>
      </section>
    </div>
  );
}
