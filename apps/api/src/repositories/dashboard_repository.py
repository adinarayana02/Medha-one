from typing import Optional
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import (
    CodingSubmission,
    InterviewSession,
    QuestionAnalysis,
    ReadinessMetric,
    Resume,
)


class DashboardRepository:
    @staticmethod
    async def get_or_create_readiness(db: AsyncSession, user_id: str) -> ReadinessMetric:
        rm = (
            await db.execute(select(ReadinessMetric).where(ReadinessMetric.user_id == user_id))
        ).scalar_one_or_none()
        if rm is None:
            rm = ReadinessMetric(user_id=user_id)
            db.add(rm)
            await db.commit()
            await db.refresh(rm)
        return rm

    @staticmethod
    async def get_user_counts(db: AsyncSession, user_id: str) -> dict:
        row = (
            await db.execute(
                select(
                    select(func.count(InterviewSession.id))
                    .where(InterviewSession.user_id == user_id)
                    .scalar_subquery(),
                    select(func.count(QuestionAnalysis.id))
                    .where(QuestionAnalysis.user_id == user_id)
                    .scalar_subquery(),
                    select(func.count(CodingSubmission.id))
                    .where(CodingSubmission.user_id == user_id)
                    .scalar_subquery(),
                    select(func.count(Resume.id))
                    .where(Resume.user_id == user_id)
                    .scalar_subquery(),
                )
            )
        ).one()
        return {
            "sessions": int(row[0] or 0),
            "analyses": int(row[1] or 0),
            "coding": int(row[2] or 0),
            "resumes": int(row[3] or 0),
        }
