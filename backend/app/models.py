from datetime import datetime, timezone
from typing import Optional, List

from sqlalchemy import JSON, Column
from sqlmodel import SQLModel, Field


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    name: str
    password_hash: str
    # sender profile (FROM block on drafted documents)
    address: str = ""
    phone: str = ""
    created_at: datetime = Field(default_factory=utcnow)


class Matter(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    ref: str = Field(index=True, unique=True)  # e.g. NYA-2026-0001
    owner_id: Optional[int] = Field(default=None, foreign_key="user.id", index=True)
    session_id: Optional[str] = Field(default=None, index=True)  # anon fallback

    domain: str  # traffic | efir | insurance | consumer | tenancy | employment | dv | family
    title: str = ""
    status: str = Field(default="draft")  # draft | review | sent

    recipient: Optional[str] = None
    body: List[str] = Field(default_factory=list, sa_column=Column(JSON))
    citations: List[dict] = Field(default_factory=list, sa_column=Column(JSON))

    emergency: bool = Field(default=False)

    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
