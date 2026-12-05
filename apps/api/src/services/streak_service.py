from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession

from src.repositories.credit_repository import CreditRepository
from src.repositories.dashboard_repository import DashboardRepository
from src.repositories.interview_repository import InterviewRepository


class StreakService:
    @staticmethod
    async def get_streak_summary(db: AsyncSession, user_id: str) -> dict:
        rm = await DashboardRepository.get_or_create_readiness(db, user_id)
        sessions = await InterviewRepository.list_sessions(db, user_id, limit=50)
        distinct_days = sorted(
            {s.created_at.date().isoformat() for s in sessions if s.created_at},
            reverse=True,
        )
        return {
            "streak_days": rm.streak_days or len(distinct_days),
            "active_dates": distinct_days[:30],
            "last_activity": distinct_days[0] if distinct_days else None,
            "readiness_scores": {
                "dsa": rm.dsa_score,
                "system_design": rm.system_design_score,
                "behavioral": rm.behavioral_score,
                "sql": rm.sql_score,
                "overall": rm.overall_readiness,
            },
        }

    @staticmethod
    async def record_activity_and_refresh(db: AsyncSession, user_id: str, category: str, score: int) -> None:
        rm = await DashboardRepository.get_or_create_readiness(db, user_id)
        cat = category.lower()
        if any(k in cat for k in ("dsa", "algorithm", "coding")):
            rm.dsa_score = score if rm.dsa_score == 0 else round((rm.dsa_score + score) / 2)
        elif any(k in cat for k in ("system", "backend", "architecture")):
            rm.system_design_score = score if rm.system_design_score == 0 else round((rm.system_design_score + score) / 2)
        elif any(k in cat for k in ("behavioral", "hr", "verbal")):
            rm.behavioral_score = score if rm.behavioral_score == 0 else round((rm.behavioral_score + score) / 2)
        elif "sql" in cat or "data" in cat:
            rm.sql_score = score if rm.sql_score == 0 else round((rm.sql_score + score) / 2)

        non_zero = [v for v in (rm.dsa_score, rm.system_design_score, rm.behavioral_score, rm.sql_score) if v > 0]
        rm.overall_readiness = round(sum(non_zero) / len(non_zero)) if non_zero else score
        rm.streak_days = max(1, (rm.streak_days or 0) + (0 if rm.updated_at and rm.updated_at.date() == datetime.now(timezone.utc).date() else 1))
        rm.updated_at = datetime.now(timezone.utc)

        sub = await CreditRepository.get_or_create_subscription(db, user_id)
        sub.monthly_sessions_used = (sub.monthly_sessions_used or 0) + 1
        await db.flush()
