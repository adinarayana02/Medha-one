from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.schemas.schemas import UserProfileUpdate
from src.services.user_service import UserService


class UsersController:
    @staticmethod
    async def get_me(db: AsyncSession, current_user: User) -> dict:
        return await UserService.get_full_profile(db, current_user)

    @staticmethod
    async def update_me(db: AsyncSession, current_user: User, body: UserProfileUpdate) -> dict:
        profile = await UserService.update_profile(db, current_user, body)
        return {"message": "Profile updated successfully.", "profile": profile}

    @staticmethod
    async def toggle_desi_mode(db: AsyncSession, current_user: User) -> dict:
        return await UserService.toggle_desi_mode(db, current_user)
