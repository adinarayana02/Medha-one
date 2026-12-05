from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any

# Auth Schemas
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=8)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

# User & Profile Schemas
class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    target_role: Optional[str] = None
    experience_level: Optional[str] = None
    preferred_languages: Optional[str] = None

# AI Service Schemas
class AIChatRequest(BaseModel):
    message: str
    context: Optional[str] = None
    mode: Optional[str] = "general"

class QuestionAnalyzeRequest(BaseModel):
    question: str
    code_snippet: Optional[str] = None
    topic: Optional[str] = "General DSA"
    language: Optional[str] = "Python"

class QuestionAnalyzeResponse(BaseModel):
    question: str
    topic: str
    core_concept: str
    solution_approach: str
    solution_code: Optional[str] = None
    time_complexity: str
    space_complexity: str
    follow_up_questions: List[str]

class InterviewGenerateRequest(BaseModel):
    category: str = "Verbal & Behavioral"
    difficulty: str = "Medium"
    language: str = "Python"
    num_questions: int = 3

class InterviewEvaluateRequest(BaseModel):
    session_id: Optional[str] = None
    question: str
    candidate_answer: str
    category: str = "Verbal & Behavioral"

class InterviewEvaluateResponse(BaseModel):
    accuracy_score: int
    feedback: str
    missing_concepts: List[str]
    suggested_star_answer: str
    follow_up_question: str

class ResumeAnalyzeRequest(BaseModel):
    resume_text: str
    target_role: Optional[str] = "Software Engineer"

class ResumeAnalyzeResponse(BaseModel):
    ats_score: int
    detected_skills: List[str]
    strengths: List[str]
    improvement_recommendations: List[str]
    targeted_interview_questions: List[str]

# Payment Schemas
class CreateOrderRequest(BaseModel):
    plan_slug: str # 'starter' or 'pro'
    billing_cycle: str = "monthly" # 'monthly' or 'annual'

class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    plan_slug: str
    billing_cycle: str = "monthly"
