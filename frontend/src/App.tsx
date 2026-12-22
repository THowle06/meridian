import { useEffect, useState } from "react";
import { Badge, Container, Paper, Stack, Text, Title } from "@mantine/core";

// Vite exposes any env variable prefixed with VITE_ via import.meta.env
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

type HealthStatus = "loading" | "ok" | "error";

export default function App() {
  const [status, setStatus] = useState<HealthStatus>("loading");
  const [detail, setDetail] = useState<string>("Checking connection to Meridian API...");

  useEffect(() => {
    // Verify the frontend can reach FastAPI and that CORS is configured properly
    async function checkApiHealth() {
      try {
        const response = await fetch(`${API_URL}/health`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: { status: string } = await response.json();
        setStatus("ok");
        setDetail(`Backend responded: { "status": "${data.status}" }`);
      } catch (err) {
        setStatus("error");
        setDetail(
          err instanceof Error
            ? `Failed to reach API (${err.message}). Is FastAPI running on ${API_URL}?`
            : "Failed to reach API."
        );
      }
    }

    checkApiHealth();
  }, []);

  const badgeColor = status === "ok" ? "green" : status === "error" ? "red" : "gray";

  return (
    <Container size="sm" py="xl">
      <Stack gap="md">
        <Title order={1}>Meridian</Title>

        <Paper withBorder p="md" radius="md">
          <Stack gap="xs">
            <Badge color={badgeColor} size="lg" w="fit-content">
              API Status: {status.toUpperCase()}
            </Badge>
            <Text size="sm" c="dimmed">
              {detail}
            </Text>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
