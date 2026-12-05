from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.auth_controller import AuthController
from src.database.connection import get_db, get_read_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import ForgotPasswordRequest, LoginRequest, RegisterRequest, SetPasswordRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    return await AuthController.register(payload, db)


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_read_db)):
    return await AuthController.login(payload, db)


@router.post("/logout")
async def logout():
    return await AuthController.logout()


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest):
    return await AuthController.forgot_password(payload)


@router.post("/set-password")
async def set_password(
    payload: SetPasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await AuthController.set_password(payload, db, current_user)


@router.post("/desktop-sync-token")
async def generate_sync_token(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await AuthController.generate_desktop_sync_token(db, current_user)
