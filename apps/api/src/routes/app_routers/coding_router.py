from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.coding_controller import CodingController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import CodingExecuteRequest

router = APIRouter(prefix="/coding", tags=["Coding Practice"])


@router.post("/execute")
async def execute_code(
    body: CodingExecuteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await CodingController.execute(body, current_user, db)


@router.get("/submissions")
async def list_submissions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return {"submissions": await CodingController.list_submissions(current_user, db)}
