from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import InterviewSession, User
from src.repositories.interview_repository import InterviewRepository
from src.schemas.schemas import CreateSessionRequest


class HistoryController:
    @staticmethod
    async def get_history(current_user: User, db: AsyncSession) -> dict:
        sessions = await InterviewRepository.list_sessions(db, current_user.id, limit=50)
        analyses = await InterviewRepository.list_analyses(db, current_user.id, limit=25)
        codings = await InterviewRepository.list_coding_submissions(db, current_user.id, limit=25)

        return {
            "interview_sessions": [
                {
                    "id": s.id,
                    "title": s.title,
                    "track": s.track,
                    "category": s.track,
                    "company": s.company or "General",
                    "position": s.position or "Software Engineer",
                    "status": s.status or "Completed",
                    "duration_minutes": s.duration_minutes or 45,
                    "score": s.score or 0,
                    "accuracy_score": s.score or 0,
                    "summary": s.recommendations,
                    "created_at": s.created_at.isoformat() if s.created_at else None,
                }
                for s in sessions
            ],
            "question_analyses": [
                {
                    "id": a.id,
                    "question": a.question_text,
                    "topic": a.topic,
                    "language": a.language,
                    "time_complexity": a.time_complexity,
                    "space_complexity": a.space_complexity,
                    "created_at": a.created_at.isoformat() if a.created_at else None,
                }
                for a in analyses
            ],
            "coding_submissions": [
                {
                    "id": c.id,
                    "problem_title": c.problem_title,
                    "language": c.language,
                    "status": c.status,
                    "test_cases_passed": c.test_cases_passed,
                    "total_test_cases": c.total_test_cases,
                    "created_at": c.created_at.isoformat() if c.created_at else None,
                }
                for c in codings
            ],
        }

    @staticmethod
    async def create_session(body: CreateSessionRequest, current_user: User, db: AsyncSession) -> dict:
        score = body.score if body.score is not None else (95 if body.status == "Exemplary" else 88)
        row = InterviewSession(
            user_id=current_user.id,
            title=f"{body.company.strip()} - {body.position.strip()}",
            track=body.track,
            company=body.company.strip(),
            position=body.position.strip(),
            status=body.status,
            duration_minutes=body.duration_minutes,
            score=score,
        )
        db.add(row)
        await db.commit()
        await db.refresh(row)
        return {
            "id": row.id,
            "title": row.title,
            "company": row.company,
            "position": row.position,
            "track": row.track,
            "status": row.status,
            "duration_minutes": row.duration_minutes,
            "score": row.score,
            "created_at": row.created_at.isoformat() if row.created_at else None,
        }

    @staticmethod
    async def delete_session(session_id: str, current_user: User, db: AsyncSession) -> dict:
        deleted = await InterviewRepository.delete_session(db, session_id, current_user.id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Interview session not found.")
        return {"deleted": True, "id": session_id}
