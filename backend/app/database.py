import os

from collections.abc import Generator
from dotenv import load_dotenv
from sqlmodel import Session, create_engine, text

# Load environment variables from backend/.env into os.environ
load_dotenv()

raw_database_url = os.getenv("DATABASE_URL_POOLED") or os.getenv("DATABASE_URL")

if not raw_database_url:
    raise RuntimeError(
        "Database URL not found. Set DATABASE_URL_POOLED or DATABASE_URL in backend/.env."
    )

# SQLAlchemy defaults 'postgresql://' to psycopg2, rewrite the scheme so uses the v3 driver.
if raw_database_url.startswith("postgresql://"):
    DATABASE_URL = raw_database_url.replace("postgresql://", "postgresql+psycopg://", 1)
else:
    DATABASE_URL = raw_database_url

# pool_pre_ping=True checks that a connection is alive before using it,
# which prevents errors when Neon's serverless compute wakes up from idle.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)


def verify_db_connection() -> None:
    """Run a lightweight query to confirm the Neon database is reachable."""
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))


def get_session() -> Generator[Session, None, None]:
    """FastAPI dependency that yields a scoped database session per request."""
    with Session(engine) as session:
        yield session
