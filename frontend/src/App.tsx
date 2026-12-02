import { useState } from 'react';
import {
  clearTasks,
  createTask,
  deleteTask,
  type CreateTaskRequest,
  type Task,
  updateTask,
} from './api/client';
import { AppShell } from './components/AppShell';
import { ConfirmationModal } from './components/ConfirmationModal';
import { TaskDetailsModal } from './components/TaskDetailsModal';
import { TaskFormModal } from './components/TaskFormModal';
import { useTasks } from './hooks/useTasks';

type ActiveModal =
  | { mode: 'add' }
  | { mode: 'edit'; task: Task }
  | { mode: 'details'; task: Task }
  | { mode: 'delete'; task: Task }
  | { mode: 'clear' };

/** Connects task loading and create/edit flows to the application shell. */
export function App() {
  const { tasks, loading, error, reload } = useTasks();
  const [activeModal, setActiveModal] = useState<ActiveModal | null>(null);

  async function saveTask(values: CreateTaskRequest) {
    if (activeModal?.mode === 'edit') {
      await updateTask(activeModal.task.id, values);
    } else {
      await createTask(values);
    }

    await reload();
    setActiveModal(null);
  }

  async function confirmDeletion() {
    if (activeModal?.mode === 'delete') {
      await deleteTask(activeModal.task.id);
    } else if (activeModal?.mode === 'clear') {
      await clearTasks();
    } else {
      return;
    }

    await reload();
    setActiveModal(null);
  }

  return (
    <>
      <AppShell
        tasks={tasks}
        loading={loading}
        error={error}
        onRetry={reload}
        onAddTask={() => setActiveModal({ mode: 'add' })}
        onClearAll={() => setActiveModal({ mode: 'clear' })}
        onOpenTask={(task) => setActiveModal({ mode: 'details', task })}
        onEditTask={(task) => setActiveModal({ mode: 'edit', task })}
        onDeleteTask={(task) => setActiveModal({ mode: 'delete', task })}
      />
      {(activeModal?.mode === 'add' || activeModal?.mode === 'edit') && (
        <TaskFormModal
          task={activeModal.mode === 'edit' ? activeModal.task : null}
          defaultPriority="LOW"
          onClose={() => setActiveModal(null)}
          onSubmit={saveTask}
        />
      )}
      {activeModal?.mode === 'details' && (
        <TaskDetailsModal task={activeModal.task} onClose={() => setActiveModal(null)} />
      )}
      {(activeModal?.mode === 'delete' || activeModal?.mode === 'clear') && (
        <ConfirmationModal
          mode={activeModal.mode}
          onCancel={() => setActiveModal(null)}
          onConfirm={confirmDeletion}
        />
      )}
    </>
  );
}
