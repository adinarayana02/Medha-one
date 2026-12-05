from typing import List, Optional
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import CodingSubmission, InterviewSession, QuestionAnalysis, Resume


class InterviewRepository:
    @staticmethod
    async def list_sessions(db: AsyncSession, user_id: str, limit: int = 50) -> List[InterviewSession]:
        res = await db.execute(
            select(InterviewSession)
            .where(InterviewSession.user_id == user_id)
            .order_by(desc(InterviewSession.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())

    @staticmethod
    async def get_session(db: AsyncSession, session_id: str, user_id: str) -> Optional[InterviewSession]:
        return (
            await db.execute(
                select(InterviewSession).where(
                    InterviewSession.id == session_id,
                    InterviewSession.user_id == user_id,
                )
            )
        ).scalar_one_or_none()

    @staticmethod
    async def delete_session(db: AsyncSession, session_id: str, user_id: str) -> bool:
        item = await InterviewRepository.get_session(db, session_id, user_id)
        if item is None:
            return False
        await db.delete(item)
        await db.commit()
        return True

    @staticmethod
    async def list_analyses(db: AsyncSession, user_id: str, limit: int = 25) -> List[QuestionAnalysis]:
        res = await db.execute(
            select(QuestionAnalysis)
            .where(QuestionAnalysis.user_id == user_id)
            .order_by(desc(QuestionAnalysis.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())

    @staticmethod
    async def list_coding_submissions(db: AsyncSession, user_id: str, limit: int = 25) -> List[CodingSubmission]:
        res = await db.execute(
            select(CodingSubmission)
            .where(CodingSubmission.user_id == user_id)
            .order_by(desc(CodingSubmission.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())

    @staticmethod
    async def list_resumes(db: AsyncSession, user_id: str, limit: int = 50) -> List[Resume]:
        res = await db.execute(
            select(Resume)
            .where(Resume.user_id == user_id)
            .order_by(desc(Resume.created_at))
            .limit(limit)
        )
        return list(res.scalars().all())

    @staticmethod
    async def delete_resume(db: AsyncSession, resume_id: str, user_id: str) -> bool:
        res = (
            await db.execute(
                select(Resume).where(Resume.id == resume_id, Resume.user_id == user_id)
            )
        ).scalar_one_or_none()
        if res is None:
            return False
        await db.delete(res)
        await db.commit()
        return True
