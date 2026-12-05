import uuid
from datetime import datetime, timezone
from typing import Any, List, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, JSON, String, Text, Uuid
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.database.connection import Base, TimestampMixin

StringArrayType = JSON().with_variant(ARRAY(Text), "postgresql")
JsonDataType = JSON().with_variant(JSONB, "postgresql")


class User(Base, TimestampMixin):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(Text, unique=True, index=True, nullable=False)
    full_name: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hashed_password: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    plan_type: Mapped[Optional[str]] = mapped_column(Text, default="free")
    role: Mapped[str] = mapped_column(Text, default="user")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)

    profile: Mapped[Optional["Profile"]] = relationship(
        "Profile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    subscription: Mapped[Optional["Subscription"]] = relationship(
        "Subscription", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    readiness_metrics: Mapped[Optional["ReadinessMetric"]] = relationship(
        "ReadinessMetric", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    interview_sessions: Mapped[List["InterviewSession"]] = relationship(
        "InterviewSession", back_populates="user", cascade="all, delete-orphan"
    )
    question_analyses: Mapped[List["QuestionAnalysis"]] = relationship(
        "QuestionAnalysis", back_populates="user", cascade="all, delete-orphan"
    )
    coding_submissions: Mapped[List["CodingSubmission"]] = relationship(
        "CodingSubmission", back_populates="user", cascade="all, delete-orphan"
    )
    resumes: Mapped[List["Resume"]] = relationship(
        "Resume", back_populates="user", cascade="all, delete-orphan"
    )


class Profile(Base, TimestampMixin):
    __tablename__ = "profiles"

    user_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    target_role: Mapped[Optional[str]] = mapped_column(Text, default="Software Engineer")
    experience_level: Mapped[Optional[str]] = mapped_column(Text, default="Mid-Level")
    preferred_languages: Mapped[Optional[List[str]]] = mapped_column(
        StringArrayType, default=lambda: ["Python", "TypeScript"]
    )
    desi_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    resume_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    skills_extracted: Mapped[Optional[List[str]]] = mapped_column(StringArrayType, nullable=True)
    target_companies: Mapped[Optional[str]] = mapped_column(Text, default="Google, Stripe, Razorpay")
    preferred_model: Mapped[Optional[str]] = mapped_column(Text, default="anthropic/claude-3.5-sonnet")
    sync_token: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="profile")


class Plan(Base, TimestampMixin):
    __tablename__ = "plans"

    slug: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    price_monthly_inr: Mapped[int] = mapped_column(Integer, default=0)
    price_annual_inr: Mapped[int] = mapped_column(Integer, default=0)
    monthly_credits: Mapped[int] = mapped_column(Integer, default=25)
    mock_interviews_limit: Mapped[int] = mapped_column(Integer, default=5)
    features_json: Mapped[Optional[Any]] = mapped_column(JsonDataType, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class Subscription(Base, TimestampMixin):
    __tablename__ = "subscriptions"

    user_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    plan_slug: Mapped[str] = mapped_column(Text, default="free")
    status: Mapped[str] = mapped_column(Text, default="active")
    credits_remaining: Mapped[int] = mapped_column(Integer, default=25)
    credits_total: Mapped[int] = mapped_column(Integer, default=25)
    monthly_sessions_used: Mapped[int] = mapped_column(Integer, default=0)
    monthly_sessions_total: Mapped[int] = mapped_column(Integer, default=10)
    billing_cycle: Mapped[str] = mapped_column(Text, default="monthly")
    current_period_end: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    razorpay_subscription_id: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="subscription")


class Coupon(Base, TimestampMixin):
    __tablename__ = "coupons"

    code: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    discount_percent: Mapped[int] = mapped_column(Integer, default=20)
    applies_to_cycle: Mapped[str] = mapped_column(String(20), default="annual")
    max_uses: Mapped[int] = mapped_column(Integer, default=1000)
    used_count: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class Payment(Base, TimestampMixin):
    __tablename__ = "payments"

    user_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="INR")
    status: Mapped[str] = mapped_column(String(50), default="created")
    order_id: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    payment_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    plan_slug: Mapped[str] = mapped_column(String(50), nullable=False)
    billing_cycle: Mapped[str] = mapped_column(String(20), default="monthly")
    coupon_code: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    invoice_number: Mapped[Optional[str]] = mapped_column(String(64), unique=True, nullable=True)


class UsageRecord(Base):
    __tablename__ = "usage_records"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    action_type: Mapped[str] = mapped_column(String(64), nullable=False)
    credits_delta: Mapped[int] = mapped_column(Integer, default=-1)
    balance_after: Mapped[int] = mapped_column(Integer, default=0)
    model_used: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    metadata_json: Mapped[Optional[Any]] = mapped_column(JsonDataType, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[Optional[str]] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )
    title: Mapped[str] = mapped_column(Text, nullable=False)
    track: Mapped[str] = mapped_column(Text, nullable=False)
    company: Mapped[Optional[str]] = mapped_column(Text, default="General")
    position: Mapped[Optional[str]] = mapped_column(Text, default="Software Engineer")
    score: Mapped[Optional[int]] = mapped_column(Integer, default=0)
    status: Mapped[Optional[str]] = mapped_column(Text, default="Completed")
    duration_minutes: Mapped[Optional[int]] = mapped_column(Integer, default=45)
    strengths: Mapped[Optional[List[str]]] = mapped_column(StringArrayType, nullable=True)
    recommendations: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    transcript: Mapped[Optional[Any]] = mapped_column(JsonDataType, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    user: Mapped[Optional["User"]] = relationship("User", back_populates="interview_sessions")


class QuestionAnalysis(Base):
    __tablename__ = "question_analyses"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[Optional[str]] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    topic: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    language: Mapped[Optional[str]] = mapped_column(Text, default="Python")
    concept_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    solution_code: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    time_complexity: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    space_complexity: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    invariants: Mapped[Optional[List[str]]] = mapped_column(StringArrayType, nullable=True)
    edge_cases: Mapped[Optional[List[str]]] = mapped_column(StringArrayType, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    user: Mapped[Optional["User"]] = relationship("User", back_populates="question_analyses")


class CodingSubmission(Base):
    __tablename__ = "coding_submissions"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[Optional[str]] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )
    problem_title: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[Optional[str]] = mapped_column(Text, default="Python")
    code: Mapped[str] = mapped_column(Text, nullable=False)
    test_cases_passed: Mapped[Optional[int]] = mapped_column(Integer, default=0)
    total_test_cases: Mapped[Optional[int]] = mapped_column(Integer, default=0)
    status: Mapped[Optional[str]] = mapped_column(Text, default="Accepted")
    execution_time_ms: Mapped[Optional[int]] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    user: Mapped[Optional["User"]] = relationship("User", back_populates="coding_submissions")


class ReadinessMetric(Base, TimestampMixin):
    __tablename__ = "readiness_metrics"

    user_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    dsa_score: Mapped[int] = mapped_column(Integer, default=0)
    system_design_score: Mapped[int] = mapped_column(Integer, default=0)
    behavioral_score: Mapped[int] = mapped_column(Integer, default=0)
    sql_score: Mapped[int] = mapped_column(Integer, default=0)
    overall_readiness: Mapped[int] = mapped_column(Integer, default=0)
    streak_days: Mapped[int] = mapped_column(Integer, default=0)

    user: Mapped["User"] = relationship("User", back_populates="readiness_metrics")


class Resume(Base, TimestampMixin):
    __tablename__ = "resumes"

    user_id: Mapped[Optional[str]] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )
    name: Mapped[str] = mapped_column(Text, nullable=False)
    file_type: Mapped[Optional[str]] = mapped_column(Text, default="PDF")
    file_size: Mapped[Optional[str]] = mapped_column(Text, default="124 KB")
    target_role: Mapped[Optional[str]] = mapped_column(Text, default="Senior Software Engineer")
    resume_text: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ats_score: Mapped[Optional[int]] = mapped_column(Integer, default=88)
    status: Mapped[Optional[str]] = mapped_column(Text, default="Analyzed")

    user: Mapped[Optional["User"]] = relationship("User", back_populates="resumes")


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(50), default="system")
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[Optional[str]] = mapped_column(Uuid(as_uuid=False), nullable=True)
    endpoint: Mapped[str] = mapped_column(String(200), nullable=False)
    model: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    tokens: Mapped[int] = mapped_column(Integer, default=0)
    latency_ms: Mapped[int] = mapped_column(Integer, default=0)
    status_code: Mapped[int] = mapped_column(Integer, default=200)
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    details: Mapped[Optional[Any]] = mapped_column(JsonDataType, nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    inquiry_category: Mapped[str] = mapped_column(String(100), default="Technical Platform Support")
    message: Mapped[str] = mapped_column(Text, nullable=False)
    recipient_email: Mapped[str] = mapped_column(String(255), default="thotaadinarayana02@gmail.com")
    status: Mapped[str] = mapped_column(String(50), default="recorded")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
