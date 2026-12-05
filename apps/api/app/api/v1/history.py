from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user_payload
from app.models.entities import InterviewSession, QuestionAnalysis

router = APIRouter(prefix="/history", tags=["History & Records"])

@router.get("")
async def get_user_history(
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    
    # Fetch interview sessions
    sessions_stmt = select(InterviewSession).where(InterviewSession.user_id == user_id).order_by(desc(InterviewSession.created_at)).limit(10)
    sessions_res = await db.execute(sessions_stmt)
    sessions = sessions_res.scalars().all()

    # Fetch question analyses
    analyses_stmt = select(QuestionAnalysis).where(QuestionAnalysis.user_id == user_id).order_by(desc(QuestionAnalysis.created_at)).limit(10)
    analyses_res = await db.execute(analyses_stmt)
    analyses = analyses_res.scalars().all()

    return {
        "interview_sessions": [
            {
                "id": s.id,
                "category": s.category,
                "difficulty": s.difficulty,
                "accuracy_score": s.accuracy_score,
                "summary": s.summary,
                "created_at": s.created_at.isoformat() if s.created_at else None
            }
            for s in sessions
        ],
        "question_analyses": [
            {
                "id": a.id,
                "question": a.question_text,
                "topic": a.topic,
                "time_complexity": a.time_complexity,
                "space_complexity": a.space_complexity,
                "created_at": a.created_at.isoformat() if a.created_at else None
            }
            for a in analyses
        ]
    }
