from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user_payload
from app.models.entities import Subscription, Payment, User
from app.schemas.schemas import CreateOrderRequest, VerifyPaymentRequest
from app.services.payment_service import PaymentService

router = APIRouter(prefix="", tags=["Subscriptions & Billing"])

@router.get("/subscriptions/plans")
async def get_plans():
    return {
        "plans": [
            {
                "slug": "free",
                "name": "Free",
                "price_monthly_inr": 0,
                "price_annual_inr": 0,
                "credits": 25,
                "interviews": 3
            },
            {
                "slug": "starter",
                "name": "Starter",
                "price_monthly_inr": 799,
                "price_annual_inr": 639,
                "credits": 300,
                "interviews": 25
            },
            {
                "slug": "pro",
                "name": "Pro",
                "price_monthly_inr": 1999,
                "price_annual_inr": 1599,
                "credits": 99999,
                "interviews": 99999
            }
        ]
    }

@router.get("/subscriptions/current")
async def get_current_subscription(
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    stmt = select(Subscription).where(Subscription.user_id == user_id)
    res = await db.execute(stmt)
    sub = res.scalar_one_or_none()
    if not sub:
        return {
            "plan_slug": "free",
            "status": "active",
            "credits_remaining": 25,
            "credits_total": 25,
            "billing_cycle": "monthly"
        }
    return {
        "plan_slug": sub.plan_slug,
        "status": sub.status,
        "credits_remaining": sub.credits_remaining,
        "credits_total": sub.credits_total,
        "billing_cycle": sub.billing_cycle,
        "current_period_end": sub.current_period_end
    }

@router.post("/payments/create-order")
async def create_payment_order(
    body: CreateOrderRequest,
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    price_map = {
        "starter": 799 if body.billing_cycle == "monthly" else 7668,
        "pro": 1999 if body.billing_cycle == "monthly" else 19188
    }
    amount = price_map.get(body.plan_slug, 799)
    order_data = PaymentService.create_order(amount, f"{user_id}_{body.plan_slug}")

    # Record payment order in database
    payment = Payment(
        user_id=user_id,
        amount=amount,
        currency="INR",
        status="created",
        order_id=order_data["order_id"],
        plan_slug=body.plan_slug
    )
    db.add(payment)
    await db.commit()

    return order_data

@router.post("/payments/verify")
async def verify_payment(
    body: VerifyPaymentRequest,
    payload: dict = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    is_valid = PaymentService.verify_payment_signature(
        body.razorpay_order_id,
        body.razorpay_payment_id,
        body.razorpay_signature
    )
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid payment signature.")

    # Upgrade subscription
    sub_stmt = select(Subscription).where(Subscription.user_id == user_id)
    sub_res = await db.execute(sub_stmt)
    sub = sub_res.scalar_one_or_none()

    credits_map = {"starter": 300, "pro": 10000}
    new_credits = credits_map.get(body.plan_slug, 300)

    if sub:
        sub.plan_slug = body.plan_slug
        sub.status = "active"
        sub.credits_remaining = new_credits
        sub.credits_total = new_credits
        sub.billing_cycle = body.billing_cycle
    else:
        sub = Subscription(
            user_id=user_id,
            plan_slug=body.plan_slug,
            status="active",
            credits_remaining=new_credits,
            credits_total=new_credits,
            billing_cycle=body.billing_cycle
        )
        db.add(sub)

    # Update payment record
    pay_stmt = select(Payment).where(Payment.order_id == body.razorpay_order_id)
    pay_res = await db.execute(pay_stmt)
    payment = pay_res.scalar_one_or_none()
    if payment:
        payment.status = "paid"
        payment.payment_id = body.razorpay_payment_id

    await db.commit()
    return {"success": True, "message": f"Successfully upgraded to {body.plan_slug.title()} plan."}
