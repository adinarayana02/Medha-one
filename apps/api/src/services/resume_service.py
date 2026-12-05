import re
import uuid
from typing import Dict, Any

from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from src.config.settings import settings
from src.database.models import Resume
from src.services.ai_service import AIService
from src.utils.text_extractor import extract_text_from_upload


class ResumeService:
    @staticmethod
    async def upload_and_analyze(
        db: AsyncSession,
        *,
        user_id: str,
        file: UploadFile,
        target_role: str = "Senior Software Engineer",
        preferred_model: str = "anthropic/claude-3.5-sonnet",
    ) -> Dict[str, Any]:
        raw_bytes = await file.read()
        if len(raw_bytes) > settings.MAX_UPLOAD_BYTES:
            raise ValueError("Uploaded file exceeds 10 MB limit.")

        safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", file.filename or "resume.pdf")
        user_dir = settings.UPLOAD_DIR / user_id
        user_dir.mkdir(parents=True, exist_ok=True)
        stored_path = user_dir / f"{uuid.uuid4().hex[:8]}_{safe_name}"
        stored_path.write_bytes(raw_bytes)

        extracted_text = extract_text_from_upload(safe_name, raw_bytes)
        analysis = await AIService.analyze_resume(
            extracted_text,
            target_role,
            preferred_model=preferred_model,
            db=db,
            user_id=user_id,
        )

        file_ext = safe_name.rsplit(".", 1)[-1].upper() if "." in safe_name else "PDF"
        file_size = f"{max(1.0, len(raw_bytes) / 1024):.1f} KB"

        resume_row = Resume(
            user_id=user_id,
            name=safe_name,
            file_type=file_ext,
            file_size=file_size,
            target_role=target_role,
            resume_text=extracted_text,
            ats_score=analysis["ats_score"],
            status="Analyzed",
        )
        db.add(resume_row)
        await db.commit()
        await db.refresh(resume_row)

        return {
            "resume": {
                "id": resume_row.id,
                "name": resume_row.name,
                "file_type": resume_row.file_type,
                "file_size": resume_row.file_size,
                "target_role": resume_row.target_role,
                "resume_text": resume_row.resume_text,
                "ats_score": resume_row.ats_score,
                "status": resume_row.status,
                "created_at": resume_row.created_at.isoformat() if resume_row.created_at else None,
            },
            "analysis": analysis,
        }

    @staticmethod
    async def create_from_text_and_analyze(
        db: AsyncSession,
        *,
        user_id: str,
        name: str,
        resume_text: str,
        target_role: str = "Senior Software Engineer",
        file_type: str = "TEXT",
        file_size: str = "128 KB",
        preferred_model: str = "anthropic/claude-3.5-sonnet",
    ) -> Dict[str, Any]:
        analysis = await AIService.analyze_resume(
            resume_text,
            target_role,
            preferred_model=preferred_model,
            db=db,
            user_id=user_id,
        )
        row = Resume(
            user_id=user_id,
            name=name.strip(),
            file_type=file_type,
            file_size=file_size,
            target_role=target_role,
            resume_text=resume_text,
            ats_score=analysis["ats_score"],
            status="Analyzed",
        )
        db.add(row)
        await db.commit()
        await db.refresh(row)

        return {
            "resume": {
                "id": row.id,
                "name": row.name,
                "file_type": row.file_type,
                "file_size": row.file_size,
                "target_role": row.target_role,
                "resume_text": row.resume_text,
                "ats_score": row.ats_score,
                "status": row.status,
                "created_at": row.created_at.isoformat() if row.created_at else None,
            },
            "analysis": analysis,
        }
