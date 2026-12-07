from typing import Any, Dict, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from src.database.connection import AsyncSessionLocal, get_db, get_read_db
from src.database.models import Profile, ReadinessMetric, Subscription, User
from src.utils.security import decode_token

security_bearer = HTTPBearer(auto_error=False)


async def get_current_auth_payload(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
) -> Dict[str, Any]:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return await decode_token(credentials.credentials)


async def _load_user_by_id(db: AsyncSession, user_id: str) -> Optional[User]:
    return (
        await db.execute(
            select(User)
            .options(joinedload(User.profile), joinedload(User.subscription))
            .where(User.id == user_id)
        )
    ).unique().scalar_one_or_none()


def is_supabase_email_verified(payload: Dict[str, Any]) -> bool:
    """Determine whether a decoded Supabase token represents a confirmed email address."""
    if "email_confirmed_at" in payload or "confirmed_at" in payload:
        return bool(payload.get("email_confirmed_at") or payload.get("confirmed_at"))
    if payload.get("email_verified") is False:
        return False
    user_meta = payload.get("user_metadata") or {}
    if "email_verified" in user_meta:
        return bool(user_meta.get("email_verified"))
    if payload.get("email_verified") is True:
        return True
    return bool(payload.get("sub") and payload.get("email"))


async def _ensure_supabase_user_record(payload: Dict[str, Any]) -> Optional[User]:
    """Ensure a Supabase Auth user has synchronized records in public.users/profiles/subscriptions."""
    user_id = payload.get("sub")
    email = (payload.get("email") or "").strip().lower()
    if not user_id or not email:
        return None

    token_verified = is_supabase_email_verified(payload)

    async with AsyncSessionLocal() as db:
        user = await _load_user_by_id(db, user_id)
        if user is None:
            user = (
                await db.execute(
                    select(User)
                    .options(joinedload(User.profile), joinedload(User.subscription))
                    .where(User.email == email)
                )
            ).unique().scalar_one_or_none()

        if user is None:
            meta = payload.get("user_metadata") or {}
            full_name = meta.get("full_name") or meta.get("name") or email.split("@")[0]
            user = User(
                id=user_id,
                email=email,
                full_name=full_name,
                plan_type="free",
                role="user",
                is_active=True,
                is_verified=token_verified,
            )
            db.add(user)
            await db.flush()

            db.add(Profile(user_id=user.id, target_role=meta.get("targetRole") or "Software Engineer"))
            db.add(
                Subscription(
                    user_id=user.id,
                    plan_slug="free",
                    status="active",
                    credits_remaining=25,
                    credits_total=25,
                    monthly_sessions_used=0,
                    monthly_sessions_total=5,
                )
            )
            db.add(ReadinessMetric(user_id=user.id))
            await db.commit()
            user = await _load_user_by_id(db, user.id)
        elif token_verified and not user.is_verified:
            user.is_verified = True
            await db.commit()
            user = await _load_user_by_id(db, user.id)

        return user


async def _resolve_user(payload: Dict[str, Any], db: AsyncSession) -> User:
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject.")

    is_supabase = payload.get("provider") == "supabase"
    if is_supabase and not is_supabase_email_verified(payload):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="EMAIL_NOT_VERIFIED: Please verify your email address before accessing your account.",
        )

    user = await _load_user_by_id(db, user_id)
    if (user is None or not user.is_verified) and is_supabase:
        synced_user = await _ensure_supabase_user_record(payload)
        if synced_user is not None:
            user = synced_user

    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account not found.")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User account is disabled.")
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="EMAIL_NOT_VERIFIED: Please verify your email address before accessing your account.",
        )
    return user


async def get_current_user(
    payload: Dict[str, Any] = Depends(get_current_auth_payload),
    db: AsyncSession = Depends(get_db),
) -> User:
    return await _resolve_user(payload, db)


async def get_current_user_read(
    payload: Dict[str, Any] = Depends(get_current_auth_payload),
    db: AsyncSession = Depends(get_read_db),
) -> User:
    return await _resolve_user(payload, db)


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
    db: AsyncSession = Depends(get_db),
) -> Optional[User]:
    if not credentials or not credentials.credentials:
        return None
    try:
        payload = await decode_token(credentials.credentials)
        return await get_current_user(payload=payload, db=db)
    except HTTPException:
        return None


async def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if (current_user.role or "user").lower() != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges required.",
        )
    return current_user
