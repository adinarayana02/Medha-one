from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.platform_controller import PlatformController
from src.database.connection import get_db
from src.middleware.auth_middleware import require_admin
from src.schemas.schemas import AdminCreditGrantRequest, AdminRoleUpdateRequest

router = APIRouter(tags=["Platform Users"], dependencies=[Depends(require_admin)])


@router.get("/platform/users")
@router.get("/admin/users")
async def list_platform_users(db: AsyncSession = Depends(get_db)):
    return await PlatformController.list_users(db)


@router.post("/platform/users/{user_id}/credits")
@router.post("/admin/users/{user_id}/credits")
async def grant_user_credits(
    user_id: str,
    body: AdminCreditGrantRequest,
    db: AsyncSession = Depends(get_db),
):
    return await PlatformController.grant_credits(user_id, body, db)


@router.patch("/platform/users/{user_id}/role")
@router.patch("/admin/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    body: AdminRoleUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    return await PlatformController.update_role(user_id, body, db)
