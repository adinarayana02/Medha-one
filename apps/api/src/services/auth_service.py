import asyncio
import secrets
from fastapi import HTTPException, status
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from src.database.models import User
from src.repositories.credit_repository import CreditRepository
from src.repositories.dashboard_repository import DashboardRepository
from src.repositories.user_repository import UserRepository
from src.services.user_service import UserService
from src.utils.security import create_access_token, get_password_hash, verify_password


class AuthService:
    @staticmethod
    async def _exists_in_supabase_auth(db: AsyncSession, email: str) -> bool:
        try:
            res = await db.execute(
                text("SELECT 1 FROM auth.users WHERE lower(email) = :email LIMIT 1"),
                {"email": email.strip().lower()},
            )
            return res.first() is not None
        except Exception:
            return False

    @staticmethod
    async def register(db: AsyncSession, name: str, email: str, password: str) -> dict:
        clean_email = email.strip().lower()
        existing = await UserRepository.get_by_email(db, clean_email)

        if existing:
            # If the row was only pre-seeded in public.users with no password and no Supabase Auth identity,
            # allow completing account activation cleanly.
            has_auth_identity = await AuthService._exists_in_supabase_auth(db, clean_email)
            if not existing.hashed_password and not has_auth_identity:
                existing.full_name = name.strip()
                existing.hashed_password = await asyncio.to_thread(get_password_hash, password)
                existing.is_verified = True
                profile = await UserRepository.get_or_create_profile(db, existing.id)
                sub = await CreditRepository.get_or_create_subscription(db, existing.id)
                await DashboardRepository.get_or_create_readiness(db, existing.id)
                await db.commit()
                await db.refresh(existing)

                token = create_access_token({"sub": existing.id, "email": existing.email, "role": existing.role})
                return {
                    "access_token": token,
                    "token_type": "bearer",
                    "user": UserService.serialize_full_profile(existing, profile, sub),
                }

            if not existing.hashed_password and has_auth_identity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="This email is already registered (via Google Sign-In or Supabase Auth). Please sign in with Google or use 'Forgot password?' to set a password.",
                )

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this email address already exists. Please sign in.",
            )

        hashed_pw = await asyncio.to_thread(get_password_hash, password)
        user = await UserRepository.create_user_bundle(
            db,
            email=clean_email,
            full_name=name,
            hashed_password=hashed_pw,
            role="user",
            plan_slug="free",
            credits=25,
            sessions_total=5,
        )
        token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})
        user_payload = await UserService.get_full_profile(db, user)
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user_payload,
        }

    @staticmethod
    async def login(db: AsyncSession, email: str, password: str) -> dict:
        clean_email = email.strip().lower()
        user = (
            await db.execute(
                select(User)
                .options(joinedload(User.profile), joinedload(User.subscription))
                .where(User.email == clean_email)
            )
        ).unique().scalar_one_or_none()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password combination.",
            )

        if not user.hashed_password:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="NO_LOCAL_PASSWORD: This account was created via Google Sign-In or without a password. Use 'Continue with Google' or 'Forgot password?' to set a password.",
            )

        if not await asyncio.to_thread(verify_password, password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password combination.",
            )

        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled.")

        if not user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="EMAIL_NOT_VERIFIED: Please verify your email address before signing in.",
            )

        user_payload = await UserService.get_full_profile(db, user)
        token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user_payload,
        }

    @staticmethod
    async def set_password(db: AsyncSession, user: User, new_password: str) -> dict:
        user.hashed_password = get_password_hash(new_password)
        user.is_verified = True
        await db.commit()
        return {"message": "Password updated successfully. You can now sign in with email and password."}

    @staticmethod
    async def generate_sync_token(db: AsyncSession, user: User) -> str:
        profile = await UserRepository.get_or_create_profile(db, user.id)
        token = f"medha_sync_{secrets.token_hex(12)}"
        profile.sync_token = token
        await db.commit()
        return token
