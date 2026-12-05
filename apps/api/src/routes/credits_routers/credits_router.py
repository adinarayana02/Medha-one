from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.credits_controller import CreditsController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/credits", tags=["Credits"])


@router.get("/balance")
async def get_credits_balance(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CreditsController.get_credits(db, current_user)
