from typing import Any, Dict, Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import UsageRecord
from src.repositories.credit_repository import CreditRepository


class CreditService:
    @staticmethod
    async def get_balance(db: AsyncSession, user_id: str) -> dict:
        sub = await CreditRepository.get_or_create_subscription(db, user_id)
        txns = await CreditRepository.list_transactions(db, user_id, limit=20)
        free_minutes_remaining = max(0, 10 - (sub.monthly_sessions_used or 0))
        return {
            "user_id": user_id,
            "plan": sub.plan_slug,
            "status": sub.status,
            "free_minutes_total": 10,
            "free_minutes_remaining": free_minutes_remaining,
            "credits_remaining": sub.credits_remaining,
            "credits_total": sub.credits_total,
            "monthly_sessions_used": sub.monthly_sessions_used,
            "monthly_sessions_total": sub.monthly_sessions_total,
            "credits_never_expire": True,
            "recent_transactions": [
                {
                    "id": t.id,
                    "action_type": t.action_type,
                    "credits_delta": t.credits_delta,
                    "balance_after": t.balance_after,
                    "model_used": t.model_used,
                    "created_at": t.created_at.isoformat() if t.created_at else None,
                }
                for t in txns
            ],
        }

    @staticmethod
    async def deduct(
        db: AsyncSession,
        user_id: str,
        *,
        action_type: str,
        amount: int = 1,
        model_used: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        enforce_non_negative: bool = False,
    ) -> int:
        sub = await CreditRepository.get_or_create_subscription(db, user_id)
        if enforce_non_negative and sub.plan_slug != "pro" and sub.credits_remaining < amount:
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail="Insufficient AI credits. Please upgrade your plan to continue.",
            )

        if sub.plan_slug != "pro" and sub.credits_remaining > 0:
            sub.credits_remaining = max(0, sub.credits_remaining - amount)

        record = UsageRecord(
            user_id=user_id,
            action_type=action_type,
            credits_delta=-amount,
            balance_after=sub.credits_remaining,
            model_used=model_used,
            metadata_json=metadata,
        )
        db.add(record)
        await db.flush()
        return sub.credits_remaining
