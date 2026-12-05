from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user_payload
from app.models.entities import User, Profile, Subscription
from app.schemas.schemas import UserProfileUpdate

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me")
async def get_current_user(
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    stmt = select(User).where(User.id == user_id)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    sub_stmt = select(Subscription).where(Subscription.user_id == user.id)
    sub_res = await db.execute(sub_stmt)
    subscription = sub_res.scalar_one_or_none()

    prof_stmt = select(Profile).where(Profile.user_id == user.id)
    prof_res = await db.execute(prof_stmt)
    profile = prof_res.scalar_one_or_none()

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "plan": subscription.plan_slug if subscription else "free",
        "credits_remaining": subscription.credits_remaining if subscription else 25,
        "credits_total": subscription.credits_total if subscription else 25,
        "target_role": profile.target_role if profile else "Software Developer",
        "experience_level": profile.experience_level if profile else "Mid-Level",
        "preferred_languages": profile.preferred_languages if profile else "Python, SQL",
        "created_at": user.created_at.isoformat() if user.created_at else None
    }

@router.get("/credits")
async def get_user_credits(
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    sub_stmt = select(Subscription).where(Subscription.user_id == user_id)
    sub_res = await db.execute(sub_stmt)
    subscription = sub_res.scalar_one_or_none()
    
    credits_rem = subscription.credits_remaining if subscription else 10
    credits_tot = subscription.credits_total if subscription else 10
    plan = subscription.plan_slug if subscription else "free"
    
    return {
        "user_id": user_id,
        "plan": plan,
        "free_minutes_total": 10,
        "free_minutes_remaining": 10,
        "credits_remaining": credits_rem,
        "credits_total": credits_tot,
        "credits_never_expire": True
    }

@router.post("/desi-mode")
async def toggle_desi_mode(
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    prof_stmt = select(Profile).where(Profile.user_id == user_id)
    prof_res = await db.execute(prof_stmt)
    profile = prof_res.scalar_one_or_none()
    
    # Toggle or initialize skills/preferences
    desi_state = True
    if profile:
        skills = profile.skills_extracted or {}
        desi_state = not skills.get("desi_mode", False)
        skills["desi_mode"] = desi_state
        profile.skills_extracted = skills
        await db.commit()

    return {
        "status": "success",
        "desi_mode_active": desi_state,
        "message": "Desi Mode answers calibrated to Indian conversational style and localized tech nuances." if desi_state else "Standard technical style active."
    }

@router.patch("/me")
async def update_current_user_profile(
    body: UserProfileUpdate,
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    user_stmt = select(User).where(User.id == user_id)
    user_res = await db.execute(user_stmt)
    user = user_res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if body.name:
        user.name = body.name

    prof_stmt = select(Profile).where(Profile.user_id == user.id)
    prof_res = await db.execute(prof_stmt)
    profile = prof_res.scalar_one_or_none()
    if profile:
        if body.target_role:
            profile.target_role = body.target_role
        if body.experience_level:
            profile.experience_level = body.experience_level
        if body.preferred_languages:
            profile.preferred_languages = body.preferred_languages

    await db.commit()
    return {"message": "Profile updated successfully."}
