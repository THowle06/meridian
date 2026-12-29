import { useState, type FormEvent } from "react";
import {
    Alert,
    Anchor,
    Button,
    Container,
    Paper,
    PasswordInput,
    Stack,
    Text,
    TextInput,
    Title
} from "@mantine/core";
import { useAuth } from "../context/AuthContext";

export function AuthForm() {
    const { login, register } = useAuth();
    const [mode, setMode] = useState<"login" | "register">("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isRegister = mode === 'register';

    function toggleMode() {
        setMode((prev) => (prev === "login" ? "register" : "login"));
        setError(null);
    }

    async function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError(null);

        if (isRegister && password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }

        try {
            setSubmitting(true);
            if (isRegister) {
                await register(email.trim(), password);
            } else {
                await login(email.trim(), password);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Authentication failed.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Container size="xs" py={80}>
            <Stack gap="lg">
                <Stack gap={4} align="center">
                    <Title order={1}>Meridian</Title>
                    <Text c="dimmed" size="sm">
                        {isRegister ? "Create your account" : "Sign in to your workspace"}
                    </Text>
                </Stack>

                <Paper withBorder shadow="sm" p="xl" radius="md">
                    <form onSubmit={handleSubmit}>
                        <Stack gap="md">
                            {error && (
                                <Alert color="red" title="Error" withCloseButton onClose={() => setError(null)}>
                                    {error}
                                </Alert>
                            )}

                            <TextInput
                                label="Email"
                                placeholder="you@example.com"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.currentTarget.value)}
                                disabled={submitting}
                            />

                            <PasswordInput
                                label="Password"
                                placeholder={isRegister ? "At least 8 characters" : "Your password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.currentTarget.value)}
                                disabled={submitting}
                            />

                            <Button type="submit" fullWidth loading={submitting}>
                                {isRegister ? "Create account" : "Sign in"}
                            </Button>

                            <Text ta="center" size="sm" c="dimmed">
                                {isRegister ? "Already have an account? " : "Don't have an account? "}
                                <Anchor component="button" type="button" size="sm" onClick={toggleMode}>
                                    {isRegister ? "Sign in" : "Register"}
                                </Anchor>
                            </Text>
                        </Stack>
                    </form>
                </Paper>
            </Stack>
        </Container>
    );
}
