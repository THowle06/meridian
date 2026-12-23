from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import verify_db_connection
from app.routers.tasks import router as tasks_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Run startup and shutdown tasks for the FastAPI application."""
    # Startup: verify we can reach Neon database before accepting traffic.
    verify_db_connection()
    print("Connected to Neon PostgreSQL successfully.")
    yield
    # Shutdown: add cleanup logic here later if needed


app = FastAPI(title="Meridian API", version="0.1.0", lifespan=lifespan)

# Allow the local Vite frontend dev server to make cross-origin requests to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register feature routers
app.include_router(tasks_router)


@app.get("/health", tags=["system"])
def health_check() -> dict[str, str]:
    """Basic health check endpoint to verify the API is running."""
    return {"status": "ok"}
