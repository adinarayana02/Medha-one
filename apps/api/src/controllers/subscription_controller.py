from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.repositories.billing_repository import BillingRepository
from src.repositories.credit_repository import CreditRepository
from src.schemas.schemas import CreateOrderRequest, VerifyPaymentRequest
from src.services.payment_service import PaymentService


class SubscriptionController:
    @staticmethod
    async def get_plans(db: AsyncSession) -> dict:
        plans = await BillingRepository.list_plans(db)
        return {
            "plans": [
                {
                    "slug": p.slug,
                    "name": p.name,
                    "price_monthly_inr": p.price_monthly_inr,
                    "price_annual_inr": p.price_annual_inr,
                    "credits": p.monthly_credits,
                    "interviews": p.mock_interviews_limit,
                    "features": p.features_json or [],
                }
                for p in plans
            ]
        }

    @staticmethod
    async def get_current(current_user: User, db: AsyncSession) -> dict:
        sub = await CreditRepository.get_or_create_subscription(db, current_user.id)
        return {
            "plan_slug": sub.plan_slug,
            "status": sub.status,
            "credits_remaining": sub.credits_remaining,
            "credits_total": sub.credits_total,
            "monthly_sessions_used": sub.monthly_sessions_used,
            "monthly_sessions_total": sub.monthly_sessions_total,
            "billing_cycle": sub.billing_cycle,
            "current_period_end": sub.current_period_end.isoformat() if sub.current_period_end else None,
        }

    @staticmethod
    async def list_invoices(current_user: User, db: AsyncSession) -> dict:
        rows = await BillingRepository.list_invoices(db, current_user.id)
        return {
            "invoices": [
                {
                    "id": r.invoice_number or r.order_id,
                    "order_id": r.order_id,
                    "payment_id": r.payment_id,
                    "plan": r.plan_slug.title(),
                    "billing_cycle": r.billing_cycle,
                    "amount": f"₹{r.amount:,}",
                    "amount_inr": r.amount,
                    "status": "Paid",
                    "date": r.created_at.strftime("%b %d, %Y") if r.created_at else "",
                }
                for r in rows
            ]
        }

    @staticmethod
    async def create_order(body: CreateOrderRequest, current_user: User, db: AsyncSession) -> dict:
        return await PaymentService.create_order(
            db,
            user_id=current_user.id,
            plan_slug=body.plan_slug,
            billing_cycle=body.billing_cycle,
            coupon_code=body.coupon_code,
        )

    @staticmethod
    async def verify_payment(body: VerifyPaymentRequest, current_user: User, db: AsyncSession) -> dict:
        return await PaymentService.verify_and_activate(
            db,
            user_id=current_user.id,
            order_id=body.razorpay_order_id,
            payment_id=body.razorpay_payment_id,
            signature=body.razorpay_signature,
            plan_slug=body.plan_slug,
            billing_cycle=body.billing_cycle,
        )
