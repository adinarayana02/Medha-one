from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token
from app.models.entities import User, Profile, Subscription
from app.schemas.schemas import RegisterRequest, LoginRequest, TokenResponse, ForgotPasswordRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    # Check existing user
    stmt = select(User).where(User.email == payload.email)
    res = await db.execute(stmt)
    if res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    # Create new user
    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=get_password_hash(payload.password),
        is_verified=True, # Auto-verify for onboarding
        role="user"
    )
    db.add(user)
    await db.flush()

    # Create default profile & free subscription
    profile = Profile(user_id=user.id, target_role="Software Developer")
    subscription = Subscription(
        user_id=user.id,
        plan_slug="free",
        status="active",
        credits_remaining=25,
        credits_total=25
    )
    db.add(profile)
    db.add(subscription)
    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "plan": "free",
            "credits_remaining": 25,
            "credits_total": 25
        }
    }

@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == payload.email)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()

    if not user or not user.hashed_password or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password combination."
        )

    # Fetch subscription
    sub_stmt = select(Subscription).where(Subscription.user_id == user.id)
    sub_res = await db.execute(sub_stmt)
    subscription = sub_res.scalar_one_or_none()

    token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "plan": subscription.plan_slug if subscription else "free",
            "credits_remaining": subscription.credits_remaining if subscription else 25,
            "credits_total": subscription.credits_total if subscription else 25
        }
    }

@router.post("/logout")
async def logout():
    return {"message": "Logged out successfully."}

@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest):
    return {"message": f"If an account exists for {payload.email}, password recovery instructions have been sent."}
