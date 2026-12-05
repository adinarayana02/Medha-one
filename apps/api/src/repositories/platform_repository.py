from typing import List
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import (
    AuditLog,
    InterviewSession,
    Payment,
    QuestionAnalysis,
    Subscription,
    User,
)


class PlatformRepository:
    @staticmethod
    async def get_analytics(db: AsyncSession) -> dict:
        total_users = (await db.execute(select(func.count(User.id)))).scalar() or 0
        total_analyses = (await db.execute(select(func.count(QuestionAnalysis.id)))).scalar() or 0
        total_interviews = (await db.execute(select(func.count(InterviewSession.id)))).scalar() or 0
        total_revenue = (
            await db.execute(select(func.sum(Payment.amount)).where(Payment.status == "paid"))
        ).scalar() or 0
        return {
            "total_users": int(total_users),
            "total_analyses": int(total_analyses),
            "total_interviews": int(total_interviews),
            "total_revenue_inr": int(total_revenue),
        }

    @staticmethod
    async def list_users_with_subscriptions(db: AsyncSession, limit: int = 50) -> list:
        res = await db.execute(
            select(User, Subscription)
            .outerjoin(Subscription, Subscription.user_id == User.id)
            .order_by(desc(User.created_at))
            .limit(limit)
        )
        return list(res.all())

    @staticmethod
    async def list_audit_logs(db: AsyncSession, limit: int = 30) -> List[AuditLog]:
        res = await db.execute(
            select(AuditLog).order_by(desc(AuditLog.created_at)).limit(limit)
        )
        return list(res.scalars().all())
