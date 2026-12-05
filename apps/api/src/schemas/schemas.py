from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


# ==========================================
# Auth Schemas
# ==========================================
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class SetPasswordRequest(BaseModel):
    new_password: str = Field(..., min_length=8, max_length=128)


# ==========================================
# User & Profile Schemas
# ==========================================
class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    target_role: Optional[str] = None
    experience_level: Optional[str] = None
    preferred_languages: Optional[List[str]] = None
    target_companies: Optional[str] = None
    preferred_model: Optional[str] = None


# ==========================================
# AI & Coding Schemas
# ==========================================
class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    context: Optional[str] = None
    mode: Optional[str] = "general"
    model: Optional[str] = None


class QuestionAnalyzeRequest(BaseModel):
    question: str = Field(..., min_length=3)
    code_snippet: Optional[str] = None
    topic: Optional[str] = "General DSA"
    language: Optional[str] = "Python"


class QuestionAnalyzeResponse(BaseModel):
    id: Optional[str] = None
    question: str
    topic: str
    pattern: Optional[str] = None
    core_concept: str
    solution_approach: str
    solution_code: Optional[str] = None
    time_complexity: str
    space_complexity: str
    edge_cases: List[str] = Field(default_factory=list)
    follow_up_questions: List[str] = Field(default_factory=list)


class InterviewGenerateRequest(BaseModel):
    category: str = "Backend Engineering"
    difficulty: str = "Senior"
    language: str = "Python"
    num_questions: int = Field(default=3, ge=1, le=10)


class InterviewEvaluateRequest(BaseModel):
    session_id: Optional[str] = None
    question: str
    candidate_answer: str = Field(..., min_length=3)
    category: str = "Backend Engineering"
    company: Optional[str] = "General"
    position: Optional[str] = "Software Engineer"
    duration_minutes: Optional[int] = 45


class InterviewEvaluateResponse(BaseModel):
    session_id: Optional[str] = None
    accuracy_score: int
    clarity_score: int
    technical_depth: int
    star_structure: int
    feedback: str
    strengths: List[str]
    missing_concepts: List[str]
    suggested_star_answer: str
    follow_up_question: str


class CodingTestCaseInput(BaseModel):
    input: str
    expected: str


class CodingExecuteRequest(BaseModel):
    problem_title: str = "Two Sum"
    language: str = "Python"
    code: str = Field(..., min_length=1)
    submit: bool = False
    test_cases: Optional[List[CodingTestCaseInput]] = None


class ResumeAnalyzeRequest(BaseModel):
    name: Optional[str] = "Uploaded Resume"
    resume_text: str = Field(..., min_length=10)
    target_role: Optional[str] = "Software Engineer"
    file_type: Optional[str] = "TEXT"
    file_size: Optional[str] = None


class ResumeAnalyzeResponse(BaseModel):
    id: Optional[str] = None
    ats_score: int
    detected_skills: List[str]
    strengths: List[str]
    improvement_recommendations: List[str]
    targeted_interview_questions: List[str]


class CreateSessionRequest(BaseModel):
    company: str = Field(..., min_length=1)
    position: str = Field(..., min_length=1)
    track: str = "Technical Interview"
    status: str = "Completed"
    duration_minutes: int = Field(default=45, ge=1, le=240)
    score: Optional[int] = None


# ==========================================
# Subscriptions, Coupons & Payments Schemas
# ==========================================
class CreateOrderRequest(BaseModel):
    plan_slug: str
    billing_cycle: str = "monthly"
    coupon_code: Optional[str] = None


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    plan_slug: str
    billing_cycle: str = "monthly"


class ValidateCouponRequest(BaseModel):
    code: str
    plan_slug: str = "starter"
    billing_cycle: str = "annual"


# ==========================================
# Notifications & Contact Schemas
# ==========================================
class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    subject: Optional[str] = "Technical Platform Support"
    message: str = Field(..., min_length=5)


class AdminCreditGrantRequest(BaseModel):
    credits: int = Field(default=50, ge=1, le=10000)


class AdminRoleUpdateRequest(BaseModel):
    role: str = Field(..., pattern="^(user|admin)$")
