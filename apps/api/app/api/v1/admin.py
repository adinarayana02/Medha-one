from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.core.security import get_current_user_payload
from app.models.entities import User, Subscription, Payment, QuestionAnalysis, InterviewSession

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

def verify_admin(payload: dict = Depends(get_current_user_payload)):
    if payload.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Administrator privileges required.")
    return payload

@router.get("/analytics", dependencies=[Depends(verify_admin)])
async def get_admin_analytics(db: AsyncSession = Depends(get_db)):
    total_users = (await db.execute(select(func.count(User.id)))).scalar() or 0
    total_analyses = (await db.execute(select(func.count(QuestionAnalysis.id)))).scalar() or 0
    total_interviews = (await db.execute(select(func.count(InterviewSession.id)))).scalar() or 0
    total_revenue_inr = (await db.execute(select(func.sum(Payment.amount)).where(Payment.status == "paid"))).scalar() or 0

    return {
        "total_users": total_users,
        "total_analyses": total_analyses,
        "total_interviews": total_interviews,
        "total_revenue_inr": total_revenue_inr,
        "ai_service_uptime": "99.98%",
        "active_models": ["DeepSeek-V3", "Qwen-2.5-Coder", "Gemini-2.5-Flash"]
    }

@router.get("/users", dependencies=[Depends(verify_admin)])
async def list_admin_users(db: AsyncSession = Depends(get_db)):
    stmt = select(User).limit(50)
    res = await db.execute(stmt)
    users = res.scalars().all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None
        }
        for u in users
    ]
