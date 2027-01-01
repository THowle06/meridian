const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const AUTH_URL = `${API_URL}/api/v1/auth`;

export const TOKEN_STORAGE_KEY = "meridian_access_token";
export const UNAUTHORIZED_EVENT = "meridian:unauthorized";

export interface User {
    id: string;
    email: string;
    created_at: string;
    updated_at: string;
}

export interface AuthTokenResponse {
    access_token: string;
    token_type: string;
}

export function getStoredToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
}

/**
 * Parse FastAPI error responses (which usually return { "detail": "..." }).
 */
export async function extractErrorMessage(response: Response): Promise<string> {
    try {
        const data = await response.json();
        if (typeof data?.detail === "string") return data.detail;
        if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
            return data.detail[0].msg;
        }
    } catch {
        // Fall through to status text if response isn't JSON
    }
    return `Request failed with status ${response.status}`;
}

/**
 * Register a new user account (POST /api/v1/auth/register).
 */
export async function register(email: string, password: string): Promise<User> {
    const response = await fetch(`${AUTH_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
    }
    return response.json() as Promise<User>;
}

/**
 * Log in with email & password (POST /api/v1/auth/login).
 * Uses form-encoded data to match FastAPI's OAuth2PasswordRequestForm.
 */
export async function login(email: string, password: string): Promise<AuthTokenResponse> {
    const formBody = new URLSearchParams();
    formBody.append("username", email);
    formBody.append("password", password);

    const response = await fetch(`${AUTH_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formBody,
    });

    if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
    }
    return response.json() as Promise<AuthTokenResponse>;
}

/**
 * Fetch the currently authenticated user (GET /api/v1/auth/me).
 */
export async function fetchMe(token: string): Promise<User> {
    const response = await fetch(`${AUTH_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
        throw new Error(await extractErrorMessage(response));
    }
    return response.json() as Promise<User>;
}
