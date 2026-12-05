from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.platform_controller import PlatformController
from src.database.connection import get_db
from src.middleware.auth_middleware import require_admin

router = APIRouter(tags=["Platform Operations"], dependencies=[Depends(require_admin)])


@router.get("/platform/analytics")
@router.get("/admin/analytics")
async def get_analytics(db: AsyncSession = Depends(get_db)):
    return await PlatformController.analytics(db)
