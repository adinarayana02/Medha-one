from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.ai_controller import AIController
from src.controllers.resume_controller import ResumeController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import (
    AIChatRequest,
    InterviewEvaluateRequest,
    InterviewEvaluateResponse,
    InterviewGenerateRequest,
    QuestionAnalyzeRequest,
    QuestionAnalyzeResponse,
    ResumeAnalyzeRequest,
)

router = APIRouter(prefix="/ai", tags=["AI Intelligence"])


@router.post("/chat")
async def chat_stream(
    body: AIChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await AIController.chat_stream(body, current_user, db)


@router.post("/analyze-question", response_model=QuestionAnalyzeResponse)
async def analyze_question(
    body: QuestionAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await AIController.analyze_question(body, current_user, db)


@router.post("/interview/generate")
async def generate_interview_questions(body: InterviewGenerateRequest):
    return await AIController.generate_interview(body)


@router.post("/interview/evaluate", response_model=InterviewEvaluateResponse)
async def evaluate_interview_answer(
    body: InterviewEvaluateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await AIController.evaluate_interview(body, current_user, db)


@router.post("/resume/analyze")
async def analyze_resume(
    body: ResumeAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await ResumeController.analyze_resume_text(body, current_user, db, persist=False)
