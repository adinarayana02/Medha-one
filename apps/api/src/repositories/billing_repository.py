from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import Coupon, Payment, Plan


class BillingRepository:
    @staticmethod
    async def list_plans(db: AsyncSession) -> List[Plan]:
        res = await db.execute(
            select(Plan).where(Plan.is_active.is_(True)).order_by(Plan.price_monthly_inr)
        )
        return list(res.scalars().all())

    @staticmethod
    async def get_plan_by_slug(db: AsyncSession, slug: str) -> Optional[Plan]:
        return (await db.execute(select(Plan).where(Plan.slug == slug))).scalar_one_or_none()

    @staticmethod
    async def get_coupon(db: AsyncSession, code: str) -> Optional[Coupon]:
        return (
            await db.execute(select(Coupon).where(Coupon.code == code.strip().upper()))
        ).scalar_one_or_none()

    @staticmethod
    async def get_payment_by_order(db: AsyncSession, order_id: str, user_id: str) -> Optional[Payment]:
        return (
            await db.execute(
                select(Payment).where(Payment.order_id == order_id, Payment.user_id == user_id)
            )
        ).scalar_one_or_none()

    @staticmethod
    async def list_invoices(db: AsyncSession, user_id: str, limit: int = 20) -> List[Payment]:
        res = await db.execute(
            select(Payment)
            .where(Payment.user_id == user_id, Payment.status == "paid")
            .order_by(desc(Payment.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())
