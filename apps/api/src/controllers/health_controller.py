from fastapi.responses import RedirectResponse
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from src.config.settings import settings

DESKTOP_DOWNLOAD_URL = (
    "https://github.com/medha-one/medha_one_desktop_app/releases/download/v1.0.0/Medha-one-Setup-1.0.0.exe"
)


class HealthController:
    @staticmethod
    async def health(db: AsyncSession) -> dict:
        db_ok = True
        try:
            await db.execute(text("SELECT 1"))
        except Exception:
            db_ok = False
        return {
            "status": "healthy" if db_ok else "degraded",
            "service": settings.PROJECT_NAME,
            "version": settings.VERSION,
            "environment": settings.ENVIRONMENT,
            "database": "connected" if db_ok else "unavailable",
        }

    @staticmethod
    def redirect_desktop_download() -> RedirectResponse:
        return RedirectResponse(url=DESKTOP_DOWNLOAD_URL, status_code=307)
