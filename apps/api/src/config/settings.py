import os
import tempfile
from pathlib import Path
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """Centralized production configuration loaded from environment and .env."""

    PROJECT_NAME: str = "Medha-One API"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api/v1"

    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Security / Auth
    JWT_SECRET_KEY: str = "medha_one_super_secure_jwt_secret_key_2026_change_in_prod"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Supabase Integration
    SUPABASE_URL: str = "https://orjajmwdyzmqatphowxg.supabase.co"
    SUPABASE_PUBLISHABLE_KEY: str = ""
    SUPABASE_KEY: str = ""
    SUPABASE_SECRET_KEY: str = ""
    SUPABASE_JWKS_URL: str = "https://orjajmwdyzmqatphowxg.supabase.co/auth/v1/.well-known/jwks.json"
    SUPABASE_JWT_SECRET: Optional[str] = None

    # Database: Supabase PostgreSQL (asyncpg) or writable SQLite fallback
    DATABASE_URL: str = (
        f"sqlite+aiosqlite:///{(Path(tempfile.gettempdir()) / 'medha_one.db').as_posix()}"
        if os.getenv("VERCEL")
        else f"sqlite+aiosqlite:///{(BASE_DIR / 'medha_one.db').as_posix()}"
    )

    # AI Providers (All keys kept strictly on backend)
    OPENROUTER_API_KEY: Optional[str] = None
    OPENROUTER_MODEL: str = "anthropic/claude-3.5-sonnet"
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-2.5-flash"

    # Razorpay Payment Gateway
    RAZORPAY_KEY_ID: str = "rzp_test_medha_mock_key"
    RAZORPAY_KEY_SECRET: str = "rzp_test_medha_mock_secret"
    RAZORPAY_WEBHOOK_SECRET: str = "rzp_webhook_secret_test"

    # Uploads (serverless platforms like Vercel have a read-only bundle dir and writable /tmp)
    UPLOAD_DIR: Path = (
        Path(tempfile.gettempdir()) / "medha_uploads"
        if os.getenv("VERCEL")
        else BASE_DIR / "uploads"
    )
    MAX_UPLOAD_BYTES: int = 10 * 1024 * 1024  # 10 MB

    # Rate limiting
    RATE_LIMIT_REQUESTS: int = 120
    RATE_LIMIT_WINDOW_SECONDS: int = 60

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://medha-one.com",
        "https://app.medha-one.com",
    ]

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
try:
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
except OSError:
    settings.UPLOAD_DIR = Path(tempfile.gettempdir()) / "medha_uploads"
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
