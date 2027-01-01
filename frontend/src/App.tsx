import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Center,
  Container,
  Group,
  Loader,
  SegmentedControl,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  checkApiHealth,
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  type Task
} from "./api/tasks";
import { AuthForm } from "./components/AuthForm";
import { TaskQuickAdd } from "./components/TaskQuickAdd";
import { TaskItem } from "./components/TaskItem";
import { useAuth } from "./context/AuthContext";

type TaskFilter = 'all' | 'active' | 'completed';

export default function App() {
  const { user, loading: authLoading, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load tasks whenever the authenticated user changes
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setError(null);
      return;
    }

    async function loadInitialData() {
      try {
        setLoadingTasks(true);
        setError(null);
        const [healthy, data] = await Promise.all([checkApiHealth(), fetchTasks()]);
        setApiOnline(healthy);
        setTasks(data);
      } catch (err) {
        setApiOnline(false);
        setError(err instanceof Error ? err.message : 'Failed to load tasks from API.');
      } finally {
        setLoadingTasks(false);
      }
    }

    loadInitialData();
  }, [user]);

  if (authLoading) {
    return (
      <Center h="100vh">
        <Loader size="md" />
      </Center>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  async function handleAddTask(title: string) {
    try {
      setError(null);
      const created = await createTask({ title });
      // Prepend new task to match backend's created_at DESC ordering
      setTasks((prev) => [created, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task.");
    }
  }

  async function handleToggleTask(task: Task) {
    try {
      setError(null);
      const updated = await updateTask(task.id, { is_completed: !task.is_completed });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task.");
    }
  }

  async function handleDeleteTask(id: string) {
    try {
      setError(null);
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task.");
    }
  }

  // Derive filtered list and active count from state
  const activeCount = tasks.filter((t) => !t.is_completed).length;
  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.is_completed;
    if (filter === 'completed') return t.is_completed;
    return true;
  });

  const badgeColor = apiOnline === true ? 'green' : apiOnline === false ? 'red' : 'gray';
  const badgeLabel = apiOnline === true ? 'API: OK' : apiOnline === false ? 'API: Offline' : 'API: ...';

  return (
    <Container size="sm" py="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between" align="center">
          <Group gap="sm" align="center">
            <Title order={1}>Meridian</Title>
            <Badge color={badgeColor} variant="light" size="lg">
              {badgeLabel}
            </Badge>
          </Group>

          <Group gap="sm" align="center">
            <Text size="sm" c="dimmed">
              {user.email}
            </Text>
            <Button variant="subtle" color="gray" size="xs" onClick={logout}>
              Log out
            </Button>
          </Group>
        </Group>

        {/* Quick-Add Input */}
        <TaskQuickAdd onAdd={handleAddTask} />

        {/* Error Banner */}
        {error && (
          <Alert color="red" title="Something went wrong" withCloseButton onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Filter Bar */}
        <Group justify="space-between" align="center">
          <SegmentedControl
            value={filter}
            onChange={(value) => setFilter(value as TaskFilter)}
            data={[
              { label: 'All', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Completed', value: 'completed' },
            ]}
          />
          <Text size="sm" c="dimmed">
            {activeCount} {activeCount === 1 ? "left" : "left"}
          </Text>
        </Group>

        {/* Task List */}
        {loadingTasks ? (
          <Center py="xl">
            <Loader size="sm" />
          </Center>
        ) : visibleTasks.length === 0 ? (
          <Center py="xl">
            <Text size="sm" c="dimmed">
              {tasks.length === 0
                ? "No tasks yet. Add one above."
                : `No ${filter} tasks.`}
            </Text>
          </Center>
        ) : (
          <Stack gap="xs">
            {visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggleTask}
                onDelete={handleDeleteTask}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </Container>
  )
}
