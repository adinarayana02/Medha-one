from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import Profile, ReadinessMetric, Subscription, User


class UserRepository:
    @staticmethod
    async def get_by_id(db: AsyncSession, user_id: str) -> Optional[User]:
        return (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()

    @staticmethod
    async def get_by_email(db: AsyncSession, email: str) -> Optional[User]:
        return (
            await db.execute(select(User).where(User.email == email.strip().lower()))
        ).scalar_one_or_none()

    @staticmethod
    async def create_user_bundle(
        db: AsyncSession,
        *,
        email: str,
        full_name: str,
        hashed_password: Optional[str] = None,
        role: str = "user",
        plan_slug: str = "free",
        credits: int = 25,
        sessions_total: int = 5,
    ) -> User:
        user = User(
            email=email.strip().lower(),
            full_name=full_name.strip(),
            hashed_password=hashed_password,
            plan_type=plan_slug,
            role=role,
            is_active=True,
            is_verified=True,
        )
        db.add(user)
        await db.flush()

        db.add(Profile(user_id=user.id, target_role="Software Engineer"))
        db.add(
            Subscription(
                user_id=user.id,
                plan_slug=plan_slug,
                status="active",
                credits_remaining=credits,
                credits_total=credits,
                monthly_sessions_used=0,
                monthly_sessions_total=sessions_total,
            )
        )
        db.add(ReadinessMetric(user_id=user.id))
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def get_profile(db: AsyncSession, user_id: str) -> Optional[Profile]:
        return (await db.execute(select(Profile).where(Profile.user_id == user_id))).scalar_one_or_none()

    @staticmethod
    async def get_or_create_profile(db: AsyncSession, user_id: str) -> Profile:
        profile = await UserRepository.get_profile(db, user_id)
        if profile is None:
            profile = Profile(user_id=user_id)
            db.add(profile)
            await db.commit()
            await db.refresh(profile)
        return profile
