// Base URL for the FastAPI backend (configured in frontend/.env)
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const TASKS_URL = `${API_URL}/api/v1/tasks`;

export interface Task {
    id: string;
    title: string;
    description: string | null;
    is_completed: boolean;
    due_date: string | null;
    created_at: string;
    updated_at: string;
}

export interface TaskCreate {
    title: string;
    description?: string | null;
    due_date?: string | null;
}

export interface TaskUpdate {
    title?: string;
    description?: string | null;
    is_completed?: boolean;
    due_date?: string | null;
}

/**
 * Helper to parse JSON responses and throw readable errors on non-2xx status codes.
 */
async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Request failed with status ${response.status}`);
    }
    return response.json() as Promise<T>;
}

/**
 * Check backend health (GET /health).
 */
export async function checkApiHealth(): Promise<boolean> {
    const response = await fetch(`${API_URL}/health`);
    return response.ok;
}

/**
 * Fetch all tasks ordered newest-first (GET /api/v1/tasks).
 */
export async function fetchTasks(): Promise<Task[]> {
    const response = await fetch(TASKS_URL);
    return handleResponse<Task[]>(response);
}

/**
 * Create a new task (POST /api/v1/tasks).
 */
export async function createTask(payload: TaskCreate): Promise<Task> {
    const response = await fetch(TASKS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return handleResponse<Task>(response);
}

/**
 * Partially update a task, e.g. toggle is_completed (PATCH /api/v1/tasks/{id}).
 */
export async function updateTask(id: string, payload: TaskUpdate): Promise<Task> {
    const response = await fetch(`${TASKS_URL}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return handleResponse<Task>(response);
}

/**
 * Permanently delete a task (DELETE /api/v1/tasks/{id}).
 */
export async function deleteTask(id: string): Promise<void> {
    const response = await fetch(`${TASKS_URL}/${id}`, {
        method: "DELETE",
    });
    if (!response.ok) {
        throw new Error(`Failed to delete task (HTTP ${response.status})`);
    }
}
