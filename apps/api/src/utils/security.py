from datetime import datetime, timedelta, timezone
from functools import lru_cache
from typing import Any, Dict, Optional

import httpx
import jwt
from fastapi import HTTPException, status
from passlib.context import CryptContext

from src.config.settings import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire, "iss": "medha-one-api"})
    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


@lru_cache(maxsize=1)
def _get_jwks_client() -> jwt.PyJWKClient:
    return jwt.PyJWKClient(settings.SUPABASE_JWKS_URL, cache_keys=True, lifespan=3600)


async def _verify_supabase_token_via_auth_api(token: str) -> Optional[Dict[str, Any]]:
    """Fallback verification for Supabase tokens via /auth/v1/user."""
    api_key = settings.SUPABASE_PUBLISHABLE_KEY or settings.SUPABASE_KEY or settings.SUPABASE_SECRET_KEY
    if not api_key or not settings.SUPABASE_URL:
        return None
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get(
                f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user",
                headers={"Authorization": f"Bearer {token}", "apikey": api_key},
            )
            if resp.status_code == 200:
                user_data = resp.json()
                user_meta = user_data.get("user_metadata") or {}
                email_confirmed_at = user_data.get("email_confirmed_at")
                confirmed_at = user_data.get("confirmed_at")
                return {
                    "sub": user_data.get("id"),
                    "email": user_data.get("email"),
                    "user_metadata": user_meta,
                    "app_metadata": user_data.get("app_metadata") or {},
                    "email_confirmed_at": email_confirmed_at,
                    "confirmed_at": confirmed_at,
                    "email_verified": bool(
                        email_confirmed_at or confirmed_at or user_meta.get("email_verified")
                    ),
                    "provider": "supabase",
                }
    except Exception:
        return None
    return None


async def decode_token(token: str) -> Dict[str, Any]:
    """
    Validates either:
    1. Local Medha-One HS256 JWT (iss='medha-one-api' or local secret)
    2. Supabase Auth JWT (RS256/ES256 via JWKS, or HS256 via SUPABASE_JWT_SECRET / Auth API)
    """
    # 1. Try local HS256 first
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        payload["provider"] = "local"
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except jwt.InvalidTokenError:
        pass

    # 2. Try Supabase JWKS (ES256 / RS256)
    try:
        unverified_header = jwt.get_unverified_header(token)
        alg = unverified_header.get("alg", "")
        if alg in ("ES256", "RS256", "RS384", "RS512") and settings.SUPABASE_JWKS_URL:
            jwks_client = _get_jwks_client()
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                options={"verify_aud": False},
            )
            payload["provider"] = "supabase"
            return payload
        if alg == "HS256" and settings.SUPABASE_JWT_SECRET:
            payload = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                options={"verify_aud": False},
            )
            payload["provider"] = "supabase"
            return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except Exception:
        pass

    # 3. Fallback: validate token directly against Supabase Auth /user
    sb_payload = await _verify_supabase_token_via_auth_api(token)
    if sb_payload and sb_payload.get("sub"):
        return sb_payload

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )
