import { useState } from 'react';
import { createTask, type CreateTaskRequest, type Task, updateTask } from './api/client';
import { AppShell } from './components/AppShell';
import { TaskFormModal } from './components/TaskFormModal';
import { useTasks } from './hooks/useTasks';

type ActiveTaskModal = { mode: 'add' } | { mode: 'edit'; task: Task };

/** Connects task loading and create/edit flows to the application shell. */
export function App() {
  const { tasks, loading, error, reload } = useTasks();
  const [activeModal, setActiveModal] = useState<ActiveTaskModal | null>(null);

  async function saveTask(values: CreateTaskRequest) {
    if (activeModal?.mode === 'edit') {
      await updateTask(activeModal.task.id, values);
    } else {
      await createTask(values);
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
        onEditTask={(task) => setActiveModal({ mode: 'edit', task })}
      />
      {activeModal && (
        <TaskFormModal
          task={activeModal.mode === 'edit' ? activeModal.task : null}
          defaultPriority="LOW"
          onClose={() => setActiveModal(null)}
          onSubmit={saveTask}
        />
      )}
    </>
  );
}
