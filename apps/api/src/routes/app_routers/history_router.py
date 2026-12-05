from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.history_controller import HistoryController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import CreateSessionRequest

router = APIRouter(prefix="/history", tags=["History & Sessions"])


@router.get("")
async def get_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await HistoryController.get_history(current_user, db)


@router.post("/sessions")
async def create_session(
    body: CreateSessionRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await HistoryController.create_session(body, current_user, db)


@router.delete("/sessions/{session_id}")
async def delete_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await HistoryController.delete_session(session_id, current_user, db)
