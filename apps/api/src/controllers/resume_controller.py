from fastapi import HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.repositories.interview_repository import InterviewRepository
from src.repositories.user_repository import UserRepository
from src.schemas.schemas import ResumeAnalyzeRequest
from src.services.ai_service import AIService
from src.services.resume_service import ResumeService


class ResumeController:
    @staticmethod
    async def list_resumes(current_user: User, db: AsyncSession) -> list:
        rows = await InterviewRepository.list_resumes(db, current_user.id)
        return [
            {
                "id": r.id,
                "name": r.name,
                "file_type": r.file_type,
                "file_size": r.file_size,
                "target_role": r.target_role,
                "resume_text": r.resume_text,
                "ats_score": r.ats_score,
                "status": r.status,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]

    @staticmethod
    async def upload_resume(
        file: UploadFile,
        target_role: str,
        current_user: User,
        db: AsyncSession,
    ) -> dict:
        profile = await UserRepository.get_profile(db, current_user.id)
        preferred_model = profile.preferred_model if profile else "anthropic/claude-3.5-sonnet"
        try:
            return await ResumeService.upload_and_analyze(
                db,
                user_id=current_user.id,
                file=file,
                target_role=target_role,
                preferred_model=preferred_model,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc))

    @staticmethod
    async def analyze_resume_text(
        body: ResumeAnalyzeRequest,
        current_user: User,
        db: AsyncSession,
        persist: bool = True,
    ) -> dict:
        profile = await UserRepository.get_profile(db, current_user.id)
        preferred_model = profile.preferred_model if profile else "anthropic/claude-3.5-sonnet"
        if persist:
            created = await ResumeService.create_from_text_and_analyze(
                db,
                user_id=current_user.id,
                name=body.name or "Uploaded Resume",
                resume_text=body.resume_text,
                target_role=body.target_role or "Software Engineer",
                file_type=body.file_type or "TEXT",
                file_size=body.file_size or "128 KB",
                preferred_model=preferred_model,
            )
            return {**created["analysis"], "id": created["resume"]["id"], "resume": created["resume"]}

        return await AIService.analyze_resume(
            body.resume_text,
            body.target_role or "Software Engineer",
            preferred_model=preferred_model,
            db=db,
            user_id=current_user.id,
        )

    @staticmethod
    async def delete_resume(resume_id: str, current_user: User, db: AsyncSession) -> dict:
        deleted = await InterviewRepository.delete_resume(db, resume_id, current_user.id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Resume not found.")
        return {"deleted": True, "id": resume_id}
