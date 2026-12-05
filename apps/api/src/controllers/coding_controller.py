from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.repositories.interview_repository import InterviewRepository
from src.schemas.schemas import CodingExecuteRequest
from src.services.code_runner_service import CodeRunnerService


class CodingController:
    @staticmethod
    async def execute(body: CodingExecuteRequest, current_user: User, db: AsyncSession) -> dict:
        return await CodeRunnerService.execute_and_review(
            db,
            user_id=current_user.id,
            problem_title=body.problem_title,
            language=body.language,
            code=body.code,
            submit=body.submit,
        )

    @staticmethod
    async def list_submissions(current_user: User, db: AsyncSession) -> list:
        rows = await InterviewRepository.list_coding_submissions(db, current_user.id)
        return [
            {
                "id": r.id,
                "problem_title": r.problem_title,
                "language": r.language,
                "test_cases_passed": r.test_cases_passed,
                "total_test_cases": r.total_test_cases,
                "status": r.status,
                "execution_time_ms": r.execution_time_ms,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]
