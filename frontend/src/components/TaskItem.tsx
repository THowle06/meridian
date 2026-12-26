import { ActionIcon, Badge, Checkbox, Group, Paper, Text } from "@mantine/core";
import type { Task } from "../api/tasks";

interface TaskItemProps {
    task: Task;
    onToggle: (task: Task) => void;
    onDelete: (id: string) => void;
}

/**
 * Format an ISO due date string into a short badge label (e.g., "Dec 28").
 */
function formatDueDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    });
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
    return (
        <Paper withBorder p="sm" radius="md">
            <Group justify="space-between" wrap="nowrap">
                <Group gap="sm" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                    <Checkbox
                        checked={task.is_completed}
                        onChange={() => onToggle(task)}
                        aria-label={`Mark "${task.title}" as "${task.is_completed ? 'incomplete' : 'complete'}`}
                    />
                    <Text
                        size="md"
                        td={task.is_completed ? 'line-through' : undefined}
                        c={task.is_completed ? 'dimmed' : undefined}
                        truncate
                    >
                        {task.title}
                    </Text>
                </Group>

                <Group gap="xs" wrap="nowrap">
                    {task.due_date && (
                        <Badge variant="light" color="gray" size="sm">
                            {formatDueDate(task.due_date)}
                        </Badge>
                    )}
                    <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => onDelete(task.id)}
                        aria-label={`Delete "${task.title}"`}
                    >
                        ✕
                    </ActionIcon>
                </Group>
            </Group>
        </Paper>
    );
}
