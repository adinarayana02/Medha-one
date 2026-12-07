from sqlalchemy.ext.asyncio import AsyncSession

from src.database.connection import AsyncSessionLocal
from src.database.models import Profile, Subscription, User
from src.repositories.credit_repository import CreditRepository
from src.repositories.user_repository import UserRepository
from src.schemas.schemas import UserProfileUpdate


class UserService:
    @staticmethod
    def serialize_full_profile(user: User, profile: Profile, sub: Subscription) -> dict:
        return {
            "id": user.id,
            "name": user.full_name or user.email.split("@")[0],
            "email": user.email,
            "role": user.role,
            "plan": sub.plan_slug,
            "credits_remaining": sub.credits_remaining,
            "credits_total": sub.credits_total,
            "target_role": profile.target_role,
            "experience_level": profile.experience_level,
            "preferred_languages": profile.preferred_languages or ["Python", "TypeScript"],
            "target_companies": profile.target_companies or "Google, Stripe, Razorpay",
            "preferred_model": profile.preferred_model or "anthropic/claude-3.5-sonnet",
            "desi_mode": bool(profile.desi_mode),
            "sync_token": profile.sync_token,
            "has_password": bool(user.hashed_password),
            "is_verified": bool(user.is_verified),
            "created_at": user.created_at.isoformat() if user.created_at else None,
        }

    @staticmethod
    async def get_full_profile(db: AsyncSession, user: User) -> dict:
        profile = user.__dict__.get("profile")
        sub = user.__dict__.get("subscription")
        if profile is None or sub is None:
            async with AsyncSessionLocal() as write_db:
                if profile is None:
                    profile = await UserRepository.get_or_create_profile(write_db, user.id)
                if sub is None:
                    sub = await CreditRepository.get_or_create_subscription(write_db, user.id)
        return UserService.serialize_full_profile(user, profile, sub)

    @staticmethod
    async def update_profile(db: AsyncSession, user: User, payload: UserProfileUpdate) -> dict:
        profile = await UserRepository.get_or_create_profile(db, user.id)
        if payload.name is not None:
            user.full_name = payload.name.strip()
        if payload.target_role is not None:
            profile.target_role = payload.target_role.strip()
        if payload.experience_level is not None:
            profile.experience_level = payload.experience_level.strip()
        if payload.preferred_languages is not None:
            profile.preferred_languages = payload.preferred_languages
        if payload.target_companies is not None:
            profile.target_companies = payload.target_companies.strip()
        if payload.preferred_model is not None:
            profile.preferred_model = payload.preferred_model.strip()

        await db.commit()
        return await UserService.get_full_profile(db, user)

    @staticmethod
    async def toggle_desi_mode(db: AsyncSession, user: User) -> dict:
        profile = await UserRepository.get_or_create_profile(db, user.id)
        profile.desi_mode = not bool(profile.desi_mode)
        await db.commit()
        return {
            "status": "success",
            "desi_mode_active": profile.desi_mode,
            "message": (
                "Desi Mode active: answers calibrated to natural conversational Indian engineering nuances."
                if profile.desi_mode
                else "Standard technical tone active."
            ),
        }
