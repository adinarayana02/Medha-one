import uuid
from datetime import datetime, timezone
from typing import AsyncGenerator

from sqlalchemy import DateTime, Uuid
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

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


def _build_engine():
    db_url = settings.DATABASE_URL
    if db_url.startswith("sqlite"):
        return create_async_engine(
            db_url,
            echo=False,
            connect_args={"check_same_thread": False},
        )

    # Normalize SSL query param for asyncpg & disable statement cache for PgBouncer (port 6543)
    connect_args = {
        "statement_cache_size": 0,
        "prepared_statement_cache_size": 0,
    }
    if "?ssl=require" in db_url:
        db_url = db_url.replace("?ssl=require", "")
        connect_args["ssl"] = "require"
    elif "&ssl=require" in db_url:
        db_url = db_url.replace("&ssl=require", "")
        connect_args["ssl"] = "require"

    return create_async_engine(
        db_url,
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
    if settings.DATABASE_URL.startswith("sqlite")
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
