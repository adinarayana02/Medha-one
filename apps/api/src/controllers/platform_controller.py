from sqlalchemy.ext.asyncio import AsyncSession

from src.schemas.schemas import AdminCreditGrantRequest, AdminRoleUpdateRequest
from src.services.platform_service import PlatformService


class PlatformController:
    @staticmethod
    async def analytics(db: AsyncSession) -> dict:
        return await PlatformService.get_overview(db)

    @staticmethod
    async def list_users(db: AsyncSession) -> list:
        return await PlatformService.list_users(db)

    @staticmethod
    async def grant_credits(user_id: str, body: AdminCreditGrantRequest, db: AsyncSession) -> dict:
        return await PlatformService.grant_credits(db, user_id, body.credits)

    @staticmethod
    async def update_role(user_id: str, body: AdminRoleUpdateRequest, db: AsyncSession) -> dict:
        return await PlatformService.update_user_role(db, user_id, body.role)
