import { AppShell } from './components/AppShell';
import { useTasks } from './hooks/useTasks';

/** Connects task loading state to the application shell. */
export function App() {
  const { tasks, loading, error, reload } = useTasks();

  return <AppShell tasks={tasks} loading={loading} error={error} onRetry={reload} />;
}