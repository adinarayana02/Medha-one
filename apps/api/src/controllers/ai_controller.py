from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import InterviewSession, QuestionAnalysis, User
from src.repositories.user_repository import UserRepository
from src.schemas.schemas import (
    AIChatRequest,
    InterviewEvaluateRequest,
    InterviewGenerateRequest,
    QuestionAnalyzeRequest,
)
from src.services.ai_service import AIService
from src.services.credit_service import CreditService
from src.services.streak_service import StreakService


class AIController:
    @staticmethod
    async def chat_stream(body: AIChatRequest, current_user: User, db: AsyncSession):
        profile = await UserRepository.get_profile(db, current_user.id)
        model = body.model or (profile.preferred_model if profile else None)
        return StreamingResponse(
            AIService.stream_chat(body.message, context=body.context, preferred_model=model),
            media_type="text/plain",
        )

    @staticmethod
    async def analyze_question(body: QuestionAnalyzeRequest, current_user: User, db: AsyncSession) -> dict:
        profile = await UserRepository.get_profile(db, current_user.id)
        model = profile.preferred_model if profile else None
        result = await AIService.analyze_question(
            body.question,
            body.topic or "General DSA",
            body.language or "Python",
            code_snippet=body.code_snippet,
            preferred_model=model,
            db=db,
            user_id=current_user.id,
        )

        analysis = QuestionAnalysis(
            user_id=current_user.id,
            question_text=body.question,
            topic=result["topic"],
            language=body.language or "Python",
            concept_summary=result["core_concept"],
            solution_code=result.get("solution_code"),
            time_complexity=result["time_complexity"],
            space_complexity=result["space_complexity"],
            edge_cases=result.get("edge_cases", []),
        )
        db.add(analysis)
        await CreditService.deduct(
            db,
            current_user.id,
            action_type="question_analysis",
            amount=1,
            model_used=model,
        )
        await db.commit()
        await db.refresh(analysis)
        result["id"] = analysis.id
        return result

    @staticmethod
    async def generate_interview(body: InterviewGenerateRequest) -> dict:
        questions = AIService.get_interview_questions(
            body.category, body.difficulty, body.num_questions
        )
        return {
            "category": body.category,
            "difficulty": body.difficulty,
            "language": body.language,
            "questions": questions,
        }

    @staticmethod
    async def evaluate_interview(body: InterviewEvaluateRequest, current_user: User, db: AsyncSession) -> dict:
        profile = await UserRepository.get_profile(db, current_user.id)
        eval_result = await AIService.evaluate_interview_answer(
            body.question,
            body.candidate_answer,
            body.category,
            desi_mode=bool(profile.desi_mode) if profile else False,
            preferred_model=profile.preferred_model if profile else None,
            db=db,
            user_id=current_user.id,
        )

        session = InterviewSession(
            user_id=current_user.id,
            title=body.question[:90],
            track=body.category,
            company=body.company or "General",
            position=body.position or "Software Engineer",
            score=eval_result["accuracy_score"],
            status="Exemplary" if eval_result["accuracy_score"] >= 90 else "Completed",
            duration_minutes=body.duration_minutes or 45,
            strengths=eval_result["strengths"],
            recommendations=eval_result["feedback"],
            transcript={"question": body.question, "answer": body.candidate_answer},
        )
        db.add(session)
        await CreditService.deduct(
            db,
            current_user.id,
            action_type="mock_interview",
            amount=1,
            model_used=profile.preferred_model if profile else None,
        )
        await StreakService.record_activity_and_refresh(
            db, current_user.id, body.category, eval_result["accuracy_score"]
        )
        await db.commit()
        await db.refresh(session)
        eval_result["session_id"] = session.id
        return eval_result
