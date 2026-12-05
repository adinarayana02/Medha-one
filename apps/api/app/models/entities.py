from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Integer, Boolean, Text, ForeignKey, Float, JSON
from typing import Optional, List
from app.core.database import Base, TimestampMixin

class User(Base, TimestampMixin):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    hashed_password: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    role: Mapped[str] = mapped_column(String(50), default="user") # 'user' or 'admin'
    
    # Relationships
    profile: Mapped[Optional["Profile"]] = relationship("Profile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    subscription: Mapped[Optional["Subscription"]] = relationship("Subscription", back_populates="user", uselist=False, cascade="all, delete-orphan")
    interview_sessions: Mapped[List["InterviewSession"]] = relationship("InterviewSession", back_populates="user", cascade="all, delete-orphan")
    question_analyses: Mapped[List["QuestionAnalysis"]] = relationship("QuestionAnalysis", back_populates="user", cascade="all, delete-orphan")
    usage_records: Mapped[List["UsageRecord"]] = relationship("UsageRecord", back_populates="user", cascade="all, delete-orphan")

class Profile(Base, TimestampMixin):
    __tablename__ = "profiles"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    target_role: Mapped[Optional[str]] = mapped_column(String(100), default="Software Developer")
    experience_level: Mapped[Optional[str]] = mapped_column(String(50), default="Mid-Level")
    preferred_languages: Mapped[Optional[str]] = mapped_column(String(255), default="Python, SQL")
    resume_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    skills_extracted: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="profile")

class Plan(Base, TimestampMixin):
    __tablename__ = "plans"

    slug: Mapped[str] = mapped_column(String(50), unique=True, index=True) # 'free', 'starter', 'pro'
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    price_monthly_inr: Mapped[int] = mapped_column(Integer, default=0)
    price_annual_inr: Mapped[int] = mapped_column(Integer, default=0)
    monthly_credits: Mapped[int] = mapped_column(Integer, default=25)
    mock_interviews_limit: Mapped[int] = mapped_column(Integer, default=3)
    features_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

class Subscription(Base, TimestampMixin):
    __tablename__ = "subscriptions"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    plan_slug: Mapped[str] = mapped_column(String(50), default="free")
    status: Mapped[str] = mapped_column(String(50), default="active") # 'active', 'canceled', 'past_due'
    credits_remaining: Mapped[int] = mapped_column(Integer, default=25)
    credits_total: Mapped[int] = mapped_column(Integer, default=25)
    billing_cycle: Mapped[str] = mapped_column(String(20), default="monthly") # 'monthly' or 'annual'
    current_period_end: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    razorpay_subscription_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="subscription")

class Payment(Base, TimestampMixin):
    __tablename__ = "payments"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="INR")
    status: Mapped[str] = mapped_column(String(50), default="created") # 'created', 'paid', 'failed'
    order_id: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    payment_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    plan_slug: Mapped[str] = mapped_column(String(50))

class UsageRecord(Base, TimestampMixin):
    __tablename__ = "usage_records"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    action_type: Mapped[str] = mapped_column(String(50)) # 'question_analysis', 'mock_interview', 'resume_analysis'
    credits_deducted: Mapped[int] = mapped_column(Integer, default=1)
    model_used: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="usage_records")

class InterviewSession(Base, TimestampMixin):
    __tablename__ = "interview_sessions"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    category: Mapped[str] = mapped_column(String(100)) # 'Verbal & Behavioral', 'DSA', 'System Design'
    difficulty: Mapped[str] = mapped_column(String(50), default="Medium")
    language: Mapped[str] = mapped_column(String(50), default="Python")
    status: Mapped[str] = mapped_column(String(50), default="completed") # 'in_progress', 'completed'
    accuracy_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="interview_sessions")

class QuestionAnalysis(Base, TimestampMixin):
    __tablename__ = "question_analyses"

    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    topic: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    language: Mapped[Optional[str]] = mapped_column(String(50), default="Python")
    concept_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    solution_code: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    time_complexity: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    space_complexity: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="question_analyses")

class AuditLog(Base, TimestampMixin):
    __tablename__ = "audit_logs"

    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    details: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
