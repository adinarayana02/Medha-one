from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.services.credit_service import CreditService


class CreditsController:
    @staticmethod
    async def get_credits(db: AsyncSession, current_user: User) -> dict:
        return await CreditService.get_balance(db, current_user.id)
