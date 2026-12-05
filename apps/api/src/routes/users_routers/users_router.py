from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.credits_controller import CreditsController
from src.controllers.users_controller import UsersController
from src.database.connection import get_db, get_read_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user, get_current_user_read
from src.schemas.schemas import UserProfileUpdate

router = APIRouter(prefix="/users", tags=["Users & Profile"])


@router.get("/me")
async def get_me(
    current_user: User = Depends(get_current_user_read),
    db: AsyncSession = Depends(get_read_db),
):
    return await UsersController.get_me(db, current_user)


@router.patch("/me")
async def update_me(
    body: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await UsersController.update_me(db, current_user, body)


@router.get("/credits")
async def get_user_credits(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CreditsController.get_credits(db, current_user)


@router.post("/desi-mode")
async def toggle_desi_mode(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await UsersController.toggle_desi_mode(db, current_user)
