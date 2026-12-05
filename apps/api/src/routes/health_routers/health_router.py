from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.health_controller import HealthController
from src.database.connection import get_read_db

router = APIRouter(tags=["Health & Distribution"])


@router.get("/health")
async def health_check(db: AsyncSession = Depends(get_read_db)):
    return await HealthController.health(db)


@router.get("/download")
@router.get("/api/v1/download/desktop")
async def download_desktop():
    return HealthController.redirect_desktop_download()
