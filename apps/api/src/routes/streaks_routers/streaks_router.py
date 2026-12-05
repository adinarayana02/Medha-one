from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.streaks_controller import StreaksController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/streaks", tags=["Streaks & Readiness"])


@router.get("")
async def get_streaks(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await StreaksController.get_streaks(db, current_user)
