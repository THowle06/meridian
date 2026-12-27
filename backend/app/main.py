import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import verify_db_connection
from app.routers.auth import router as auth_router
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

# Read comma-separated allowed origins from env, defaulting to local Vite dev server
raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
allowed_origins = [
    origin.strip() for origin in raw_origins.split(",") if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register feature routers
app.include_router(auth_router)
app.include_router(tasks_router)


@app.get("/health", tags=["system"])
def health_check() -> dict[str, str]:
    """Basic health check endpoint to verify the API is running."""
    return {"status": "ok"}
