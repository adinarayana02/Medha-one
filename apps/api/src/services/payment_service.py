import hashlib
import hmac
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import razorpay
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.config.settings import settings
from src.database.models import Notification, Payment
from src.repositories.billing_repository import BillingRepository
from src.repositories.credit_repository import CreditRepository
from src.repositories.user_repository import UserRepository
from src.services.coupon_service import CouponService


class PaymentService:
    """Razorpay payment order generation, HMAC-SHA256 verification, and subscription lifecycle."""

    @staticmethod
    async def create_order(
        db: AsyncSession,
        *,
        user_id: str,
        plan_slug: str,
        billing_cycle: str = "monthly",
        coupon_code: Optional[str] = None,
    ) -> Dict[str, Any]:
        plan = await BillingRepository.get_plan_by_slug(db, plan_slug)
        if plan is None or plan_slug == "free":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please select a valid paid plan ('starter' or 'pro').",
            )

        amount_inr = plan.price_monthly_inr if billing_cycle == "monthly" else plan.price_annual_inr * 12
        applied_coupon = None
        if coupon_code:
            discount_info = await CouponService.validate_coupon(
                db, code=coupon_code, plan_slug=plan_slug, billing_cycle=billing_cycle
            )
            amount_inr = discount_info["final_amount_inr"]
            applied_coupon = discount_info["code"]

        amount_paise = amount_inr * 100
        order_id = f"order_{uuid.uuid4().hex[:14]}"

        # Use live Razorpay SDK if real keys are configured
        if settings.RAZORPAY_KEY_ID and not settings.RAZORPAY_KEY_ID.startswith("rzp_test_medha_mock"):
            try:
                client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
                rzp_order = client.order.create(
                    {
                        "amount": amount_paise,
                        "currency": "INR",
                        "receipt": f"rcpt_{uuid.uuid4().hex[:12]}",
                        "notes": {"user_id": user_id, "plan_slug": plan_slug},
                    }
                )
                order_id = rzp_order["id"]
            except Exception as exc:
                print(f"Razorpay live API fallback to sandbox order: {exc}")

        payment = Payment(
            user_id=user_id,
            amount=amount_inr,
            currency="INR",
            status="created",
            order_id=order_id,
            plan_slug=plan_slug,
            billing_cycle=billing_cycle,
            coupon_code=applied_coupon,
        )
        db.add(payment)
        await db.commit()

        return {
            "order_id": order_id,
            "amount": amount_paise,
            "amount_inr": amount_inr,
            "currency": "INR",
            "key_id": settings.RAZORPAY_KEY_ID,
            "coupon_applied": applied_coupon,
        }

    @staticmethod
    def verify_signature(order_id: str, payment_id: str, signature: str) -> bool:
        if settings.ENVIRONMENT == "development" and signature.startswith("test_sig_"):
            return True

        generated = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            f"{order_id}|{payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(generated, signature)

    @staticmethod
    async def verify_and_activate(
        db: AsyncSession,
        *,
        user_id: str,
        order_id: str,
        payment_id: str,
        signature: str,
        plan_slug: str,
        billing_cycle: str = "monthly",
    ) -> Dict[str, Any]:
        if not PaymentService.verify_signature(order_id, payment_id, signature):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid payment signature.")

        plan = await BillingRepository.get_plan_by_slug(db, plan_slug)
        new_credits = plan.monthly_credits if plan else (9999 if plan_slug == "pro" else 100)
        sessions_limit = plan.mock_interviews_limit if plan else (9999 if plan_slug == "pro" else 100)

        sub = await CreditRepository.get_or_create_subscription(db, user_id)
        sub.plan_slug = plan_slug
        sub.status = "active"
        sub.credits_remaining = new_credits
        sub.credits_total = new_credits
        sub.monthly_sessions_total = sessions_limit
        sub.billing_cycle = billing_cycle
        sub.current_period_end = datetime.now(timezone.utc) + timedelta(
            days=365 if billing_cycle == "annual" else 30
        )

        user = await UserRepository.get_by_id(db, user_id)
        if user:
            user.plan_type = plan_slug

        payment = await BillingRepository.get_payment_by_order(db, order_id, user_id)
        invoice_number = f"INV-{datetime.now(timezone.utc).strftime('%Y%m')}-{uuid.uuid4().hex[:6].upper()}"
        if payment:
            payment.status = "paid"
            payment.payment_id = payment_id
            payment.invoice_number = invoice_number
            if payment.coupon_code:
                coupon = await BillingRepository.get_coupon(db, payment.coupon_code)
                if coupon:
                    coupon.used_count += 1

        db.add(
            Notification(
                user_id=user_id,
                title=f"Upgraded to {plan_slug.title()} Plan",
                message=f"Payment {payment_id} verified. {new_credits} AI credits are now active.",
                category="billing",
            )
        )
        await db.commit()

        return {
            "success": True,
            "plan_slug": plan_slug,
            "credits_remaining": new_credits,
            "invoice_number": invoice_number,
            "message": f"Successfully upgraded to {plan_slug.title()} plan.",
        }
