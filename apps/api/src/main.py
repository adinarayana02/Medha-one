import asyncio
from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from src.config.settings import settings
from src.database.connection import AsyncReadSessionLocal, engine
from src.database.migrations import init_db
from src.middleware.error_middleware import RequestContextMiddleware, register_exception_handlers
from src.middleware.rate_limit_middleware import RateLimitMiddleware
from src.routes.routes import root_router


async def _warm_pool() -> None:
    if os.getenv("VERCEL"):
        return
    async def _ping() -> None:
        async with AsyncReadSessionLocal() as s:
            await s.execute(text("SELECT 1"))

    try:
        await asyncio.gather(_ping(), _ping())
    except Exception:
        pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await init_db()
        await _warm_pool()
    except Exception as exc:
        print(f"Database startup initialization skipped/degraded: {exc}")
    try:
        yield
    finally:
        await engine.dispose()


def create_app() -> FastAPI:
    application = FastAPI(
        title=settings.PROJECT_NAME,
        version=settings.VERSION,
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_origin_regex=r"https://.*\.vercel\.app",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.add_middleware(RateLimitMiddleware)
    application.add_middleware(RequestContextMiddleware)
    register_exception_handlers(application)

    application.include_router(root_router)
    return application


app = create_app()

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=settings.DEBUG)
