import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import {
    clearStoredToken,
    fetchMe,
    getStoredToken,
    login as apiLogin,
    register as apiRegister,
    setStoredToken,
    UNAUTHORIZED_EVENT,
    type User,
} from "../api/auth";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        clearStoredToken();
        setUser(null);
    }, []);

    // On initial app load, validate any stored JWT against GET /api/v1/auth/me
    useEffect(() => {
        async function hydrateUser() {
            const token = getStoredToken();
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const currentUser = await fetchMe(token);
                setUser(currentUser);
            } catch {
                clearStoredToken();
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        hydrateUser();
    }, []);

    // Listen for 401 events dispatched by any API call and auto-logout
    useEffect(() => {
        window.addEventListener(UNAUTHORIZED_EVENT, logout);
        return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
    }, [logout]);

    const login = useCallback(async (email: string, password: string) => {
        const { access_token } = await apiLogin(email, password);
        setStoredToken(access_token);
        const currentUser = await fetchMe(access_token);
        setUser(currentUser);
    }, []);

    const register = useCallback(
        async (email: string, password: string) => {
            await apiRegister(email, password);
            // Automatically log the user in right after registration
            await login(email, password);
        },
        [login]
    );

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }
    return ctx;
}
