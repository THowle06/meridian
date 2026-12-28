import {
    extractErrorMessage,
    getStoredToken,
    UNAUTHORIZED_EVENT
} from "./auth"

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
 * Build headers with the stored JWT Bearer token.
 */
function authHeaders(includeJson = false): HeadersInit {
    const headers: Record<string, string> = {};
    const token = getStoredToken();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    if (includeJson) {
        headers["Content-Type"] = "application/json";
    }
    return headers;
}

/**
 * Parse JSON responses, auto-triggering logout on 401 Unauthorized.
 */
async function handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
        throw new Error("Session expired. Please log in again.");
    }
    if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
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
    const response = await fetch(TASKS_URL, {
        headers: authHeaders(),
    });
    return handleResponse<Task[]>(response);
}

/**
 * Create a new task (POST /api/v1/tasks).
 */
export async function createTask(payload: TaskCreate): Promise<Task> {
    const response = await fetch(TASKS_URL, {
        method: "POST",
        headers: authHeaders(true),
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
        headers: authHeaders(true),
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
        headers: authHeaders(),
    });
    if (response.status === 401) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
        throw new Error("Session expired. Please log in again.");
    }
    if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
    }
}
