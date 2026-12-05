from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import Subscription, UsageRecord


class CreditRepository:
    @staticmethod
    async def get_subscription(db: AsyncSession, user_id: str) -> Optional[Subscription]:
        return (
            await db.execute(select(Subscription).where(Subscription.user_id == user_id))
        ).scalar_one_or_none()

    @staticmethod
    async def get_or_create_subscription(db: AsyncSession, user_id: str) -> Subscription:
        sub = await CreditRepository.get_subscription(db, user_id)
        if sub is None:
            sub = Subscription(
                user_id=user_id,
                plan_slug="free",
                status="active",
                credits_remaining=25,
                credits_total=25,
                monthly_sessions_used=0,
                monthly_sessions_total=5,
            )
            db.add(sub)
            await db.commit()
            await db.refresh(sub)
        return sub

    @staticmethod
    async def list_transactions(db: AsyncSession, user_id: str, limit: int = 25) -> List[UsageRecord]:
        res = await db.execute(
            select(UsageRecord)
            .where(UsageRecord.user_id == user_id)
            .order_by(desc(UsageRecord.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())
