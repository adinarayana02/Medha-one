from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Medha-One API"
    VERSION: str = "1.0.0"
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
    SUPABASE_PUBLISHABLE_KEY: str = "sb_publishable_QAzFabemdRHCW2NM6Xgc7Q_HxBi5aNZ"
    SUPABASE_KEY: str = "sb_publishable_QAzFabemdRHCW2NM6Xgc7Q_HxBi5aNZ"
    SUPABASE_SECRET_KEY: str = ""
    SUPABASE_JWKS_URL: str = "https://orjajmwdyzmqatphowxg.supabase.co/auth/v1/.well-known/jwks.json"
    
    # Database: Supports Supabase PostgreSQL and SQLite Async for fallback
    DATABASE_URL: str = "sqlite+aiosqlite:///./medha_one.db"
    
    # AI Providers (All Keys kept strictly on backend)
    OPENROUTER_API_KEY: Optional[str] = None
    OPENROUTER_MODEL: str = "auto"
    GEMINI_API_KEY: Optional[str] = None
    
    # Razorpay Payment Gateway
    RAZORPAY_KEY_ID: str = "rzp_test_medha_mock_key"
    RAZORPAY_KEY_SECRET: str = "rzp_test_medha_mock_secret"
    RAZORPAY_WEBHOOK_SECRET: str = "rzp_webhook_secret_test"
    
    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://medha-one.com",
        "https://app.medha-one.com",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
