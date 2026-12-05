from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user_payload
from app.models.entities import QuestionAnalysis, InterviewSession, Subscription, UsageRecord
from app.schemas.schemas import (
    AIChatRequest,
    QuestionAnalyzeRequest,
    QuestionAnalyzeResponse,
    InterviewGenerateRequest,
    InterviewEvaluateRequest,
    InterviewEvaluateResponse,
    ResumeAnalyzeRequest,
    ResumeAnalyzeResponse
)
from app.services.ai_service import AIService

router = APIRouter(prefix="/ai", tags=["AI Intelligence"])

@router.post("/chat")
async def chat_stream(body: AIChatRequest):
    return StreamingResponse(AIService.stream_chat(body.message), media_type="text/plain")

@router.post("/analyze-question", response_model=QuestionAnalyzeResponse)
async def analyze_question(
    body: QuestionAnalyzeRequest,
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    result = await AIService.analyze_question(body.question, body.topic or "General", body.language or "Python")

    # Record question analysis in database
    analysis = QuestionAnalysis(
        user_id=user_id,
        question_text=body.question,
        topic=body.topic,
        language=body.language,
        concept_summary=result["core_concept"],
        solution_code=result.get("solution_code"),
        time_complexity=result["time_complexity"],
        space_complexity=result["space_complexity"]
    )
    db.add(analysis)

    # Deduct credit
    sub_stmt = select(Subscription).where(Subscription.user_id == user_id)
    sub_res = await db.execute(sub_stmt)
    sub = sub_res.scalar_one_or_none()
    if sub and sub.credits_remaining > 0:
        sub.credits_remaining -= 1
        usage = UsageRecord(user_id=user_id, action_type="question_analysis", credits_deducted=1)
        db.add(usage)

    await db.commit()
    return result

@router.post("/interview/generate")
async def generate_interview_questions(body: InterviewGenerateRequest):
    """
    Returns curated interview challenge questions for the selected track and difficulty.
    """
    questions_bank = {
        "Verbal & Behavioral": [
            "Tell me about a time you handled an unexpected production outage under pressure.",
            "Describe a technical disagreement you had with an engineering lead and how you resolved it.",
            "Give an example of an ambiguous technical requirement and how you navigated it to delivery."
        ],
        "DSA & Coding": [
            "Given an integer array nums, find the contiguous subarray with the largest sum in O(n) time.",
            "Design an LRU Cache with get and put operations executing in O(1) time complexity.",
            "Implement a topological sort on a directed acyclic graph to resolve build dependency orders."
        ],
        "System Design": [
            "Design a globally distributed rate limiter that handles 100k requests/sec across 20 regions.",
            "Design an event ingestion and analytics platform capable of consuming 500,000 events/sec.",
            "Architect a real-time collaborative document editing service like Google Docs."
        ]
    }
    qs = questions_bank.get(body.category, questions_bank["Verbal & Behavioral"])
    return {
        "category": body.category,
        "difficulty": body.difficulty,
        "language": body.language,
        "questions": qs[:body.num_questions]
    }

@router.post("/interview/evaluate", response_model=InterviewEvaluateResponse)
async def evaluate_interview_answer(
    body: InterviewEvaluateRequest,
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    eval_result = await AIService.evaluate_interview_answer(body.question, body.candidate_answer, body.category)

    # Save interview session
    session = InterviewSession(
        user_id=user_id,
        category=body.category,
        difficulty="Medium",
        accuracy_score=eval_result["accuracy_score"],
        summary=eval_result["feedback"]
    )
    db.add(session)
    await db.commit()

    return eval_result

@router.post("/resume/analyze", response_model=ResumeAnalyzeResponse)
async def analyze_resume(body: ResumeAnalyzeRequest):
    return await AIService.analyze_resume(body.resume_text, body.target_role or "Software Engineer")
