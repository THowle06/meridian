import { useState, type FormEvent } from "react";
import { Button, Group, TextInput } from "@mantine/core";

interface TaskQuickAddProps {
    onAdd: (title: string) => Promise<void>;
}

export function TaskQuickAdd({ onAdd }: TaskQuickAddProps) {
    const [title, setTitle] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const trimmed = title.trim();
        if (!trimmed || submitting) return;

        try {
            setSubmitting(true);
            await onAdd(trimmed);
            setTitle(""); // Clear input only after the backend confirms creation
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <Group gap="sm" align="flex-start">
                <TextInput
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={(e) => setTitle(e.currentTarget.value)}
                    disabled={submitting}
                    style={{ flex: 1 }}
                    size="md"
                    aria-label="New task title"
                />
                <Button type="submit" size="md" loading={submitting} disabled={!title.trim()}>
                    Add
                </Button>
            </Group>
        </form>
    );
}
