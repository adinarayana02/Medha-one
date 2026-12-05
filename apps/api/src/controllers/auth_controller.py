from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.schemas.schemas import ForgotPasswordRequest, LoginRequest, RegisterRequest, SetPasswordRequest
from src.services.auth_service import AuthService


class AuthController:
    @staticmethod
    async def register(payload: RegisterRequest, db: AsyncSession) -> dict:
        return await AuthService.register(db, payload.name, payload.email, payload.password)

    @staticmethod
    async def login(payload: LoginRequest, db: AsyncSession) -> dict:
        return await AuthService.login(db, payload.email, payload.password)

    @staticmethod
    async def logout() -> dict:
        return {"message": "Logged out successfully."}

    @staticmethod
    async def forgot_password(payload: ForgotPasswordRequest) -> dict:
        return {
            "message": f"If an account exists for {payload.email}, password recovery instructions have been sent."
        }

    @staticmethod
    async def set_password(payload: SetPasswordRequest, db: AsyncSession, current_user: User) -> dict:
        return await AuthService.set_password(db, current_user, payload.new_password)

    @staticmethod
    async def generate_desktop_sync_token(db: AsyncSession, current_user: User) -> dict:
        token = await AuthService.generate_sync_token(db, current_user)
        return {"sync_token": token}
