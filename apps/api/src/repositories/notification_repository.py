from typing import List
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import ContactMessage, Notification


class NotificationRepository:
    @staticmethod
    async def list_for_user(db: AsyncSession, user_id: str, limit: int = 30) -> List[Notification]:
        res = await db.execute(
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(desc(Notification.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())

    @staticmethod
    async def mark_read(db: AsyncSession, notif_id: str, user_id: str) -> bool:
        notif = (
            await db.execute(
                select(Notification).where(
                    Notification.id == notif_id,
                    Notification.user_id == user_id,
                )
            )
        ).scalar_one_or_none()
        if notif is None:
            return False
        notif.is_read = True
        await db.commit()
        return True

    @staticmethod
    async def create_contact_message(
        db: AsyncSession,
        *,
        name: str,
        email: str,
        subject: str,
        message: str,
        status: str = "recorded",
    ) -> ContactMessage:
        record = ContactMessage(
            name=name.strip(),
            email=email.strip(),
            inquiry_category=subject,
            message=message.strip(),
            status=status,
        )
        db.add(record)
        await db.commit()
        await db.refresh(record)
        return record
