from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.config.settings import settings
from src.database.models import Notification
from src.repositories.credit_repository import CreditRepository
from src.repositories.platform_repository import PlatformRepository
from src.repositories.user_repository import UserRepository


class PlatformService:
    @staticmethod
    async def get_overview(db: AsyncSession) -> dict:
        stats = await PlatformRepository.get_analytics(db)
        logs = await PlatformRepository.list_audit_logs(db, limit=20)
        return {
            **stats,
            "database_backend": "PostgreSQL (Supabase)" if "postgresql" in settings.DATABASE_URL else "SQLite",
            "ai_service_uptime": "99.98%",
            "active_models": ["anthropic/claude-3.5-sonnet", "openai/gpt-4o", "google/gemini-2.5-flash"],
            "recent_telemetry": [
                {
                    "id": log.id,
                    "endpoint": log.endpoint,
                    "model": log.model,
                    "tokens": log.tokens,
                    "latency": f"{log.latency_ms}ms",
                    "status": log.status_code,
                    "action": log.action,
                    "created_at": log.created_at.isoformat() if log.created_at else None,
                }
                for log in logs
            ],
        }

    @staticmethod
    async def list_users(db: AsyncSession) -> list:
        rows = await PlatformRepository.list_users_with_subscriptions(db, limit=50)
        return [
            {
                "id": u.id,
                "name": u.full_name or u.email.split("@")[0],
                "email": u.email,
                "role": u.role,
                "plan": sub.plan_slug if sub else (u.plan_type or "free"),
                "credits": sub.credits_remaining if sub else 0,
                "is_active": u.is_active,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u, sub in rows
        ]

    @staticmethod
    async def grant_credits(db: AsyncSession, target_user_id: str, credits: int) -> dict:
        user = await UserRepository.get_by_id(db, target_user_id)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        sub = await CreditRepository.get_or_create_subscription(db, target_user_id)
        sub.credits_remaining += credits
        sub.credits_total = max(sub.credits_total, sub.credits_remaining)
        db.add(
            Notification(
                user_id=target_user_id,
                title="AI Credits Added",
                message=f"+{credits} credits were allocated to your account by an administrator.",
                category="credits",
            )
        )
        await db.commit()
        return {"user_id": target_user_id, "credits_remaining": sub.credits_remaining}

    @staticmethod
    async def update_user_role(db: AsyncSession, target_user_id: str, role: str) -> dict:
        user = await UserRepository.get_by_id(db, target_user_id)
        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        user.role = role
        await db.commit()
        return {"user_id": target_user_id, "role": user.role}
