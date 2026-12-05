import os
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
import uuid
from datetime import datetime, timezone
from typing import AsyncGenerator

from sqlalchemy import DateTime, Uuid
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.pool import NullPool

from src.config.settings import settings


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


def _normalize_postgres_url(raw_url: str) -> tuple[str, dict]:
    db_url = raw_url.strip()
    if db_url.startswith("postgres://"):
        db_url = "postgresql+asyncpg://" + db_url[len("postgres://") :]
    elif db_url.startswith("postgresql://"):
        db_url = "postgresql+asyncpg://" + db_url[len("postgresql://") :]

    connect_args: dict = {
        "statement_cache_size": 0,
        "prepared_statement_cache_size": 0,
    }
    parsed = urlsplit(db_url)
    kept_params = []
    for k, v in parse_qsl(parsed.query, keep_blank_values=True):
        kl = k.lower()
        if kl in ("ssl", "sslmode"):
            if v.lower() in ("require", "verify-ca", "verify-full", "true", "1"):
                connect_args["ssl"] = "require"
        elif kl == "pgbouncer":
            continue
        else:
            kept_params.append((k, v))

    if "supabase.com" in (parsed.hostname or "") and "ssl" not in connect_args:
        connect_args["ssl"] = "require"

    clean_url = urlunsplit(
        (parsed.scheme, parsed.netloc, parsed.path, urlencode(kept_params), parsed.fragment)
    )
    return clean_url, connect_args


def _build_engine():
    db_url = settings.DATABASE_URL
    if db_url.startswith("sqlite"):
        return create_async_engine(
            db_url,
            echo=False,
            connect_args={"check_same_thread": False},
        )

    clean_url, connect_args = _normalize_postgres_url(db_url)
    if os.getenv("VERCEL"):
        return create_async_engine(
            clean_url,
            echo=False,
            poolclass=NullPool,
            connect_args=connect_args,
        )

    return create_async_engine(
        clean_url,
        echo=False,
        pool_pre_ping=False,
        pool_recycle=180,
        pool_size=10,
        max_overflow=10,
        connect_args=connect_args,
    )


engine = _build_engine()
read_engine = (
    engine
    if engine.dialect.name == "sqlite"
    else engine.execution_options(isolation_level="AUTOCOMMIT")
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)

AsyncReadSessionLocal = async_sessionmaker(
    bind=read_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def get_read_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncReadSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
