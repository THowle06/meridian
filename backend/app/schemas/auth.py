from datetime import datetime
from uuid import UUID

from pydantic import EmailStr
from sqlmodel import Field, SQLModel


class UserCreate(SQLModel):
    """Payload for registering a new user (POST /api/v1/auth/register)."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserRead(SQLModel):
    """Public user response model (never exposes hashed_password.)"""

    id: UUID
    email: EmailStr
    created_at: datetime
    updated_at: datetime


class Token(SQLModel):
    """JWT access token response returned by POST /api/v1/auth/login."""

    access_token: str
    token_type: str = "bearer"
