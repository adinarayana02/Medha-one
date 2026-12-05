from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.repositories.notification_repository import NotificationRepository
from src.schemas.schemas import ContactRequest
from src.services.notification_service import NotificationService


class NotificationController:
    @staticmethod
    async def list_notifications(current_user: User, db: AsyncSession) -> dict:
        rows = await NotificationRepository.list_for_user(db, current_user.id)
        return {
            "notifications": [
                {
                    "id": n.id,
                    "title": n.title,
                    "message": n.message,
                    "category": n.category,
                    "is_read": n.is_read,
                    "created_at": n.created_at.isoformat() if n.created_at else None,
                }
                for n in rows
            ]
        }

    @staticmethod
    async def mark_read(notif_id: str, current_user: User, db: AsyncSession) -> dict:
        updated = await NotificationRepository.mark_read(db, notif_id, current_user.id)
        if not updated:
            raise HTTPException(status_code=404, detail="Notification not found.")
        return {"id": notif_id, "is_read": True}

    @staticmethod
    async def submit_contact(body: ContactRequest, db: AsyncSession) -> dict:
        return await NotificationService.submit_contact_inquiry(
            db,
            name=body.name,
            email=body.email,
            subject=body.subject or "Technical Platform Support",
            message=body.message,
        )
