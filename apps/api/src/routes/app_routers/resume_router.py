from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.resume_controller import ResumeController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import ResumeAnalyzeRequest

router = APIRouter(prefix="/resumes", tags=["Resumes & Documents"])


@router.get("")
async def list_resumes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return {"resumes": await ResumeController.list_resumes(current_user, db)}


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form("Senior Software Engineer"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await ResumeController.upload_resume(file, target_role, current_user, db)


@router.post("")
async def create_resume(
    body: ResumeAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await ResumeController.analyze_resume_text(body, current_user, db, persist=True)


@router.delete("/{resume_id}")
async def delete_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await ResumeController.delete_resume(resume_id, current_user, db)
