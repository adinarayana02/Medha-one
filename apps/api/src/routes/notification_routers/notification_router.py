from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.notification_controller import NotificationController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import ContactRequest

router = APIRouter(tags=["Notifications & Contact"])


@router.get("/notifications")
async def list_notifications(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await NotificationController.list_notifications(current_user, db)


@router.patch("/notifications/{notif_id}/read")
async def mark_notification_read(
    notif_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await NotificationController.mark_read(notif_id, current_user, db)


@router.post("/contact")
async def submit_contact(body: ContactRequest, db: AsyncSession = Depends(get_db)):
    return await NotificationController.submit_contact(body, db)
