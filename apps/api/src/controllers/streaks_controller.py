from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.services.streak_service import StreakService


class StreaksController:
    @staticmethod
    async def get_streaks(db: AsyncSession, current_user: User) -> dict:
        return await StreakService.get_streak_summary(db, current_user.id)
