from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.repositories.billing_repository import BillingRepository


class CouponService:
    @staticmethod
    async def validate_coupon(
        db: AsyncSession,
        *,
        code: str,
        plan_slug: str,
        billing_cycle: str,
    ) -> dict:
        coupon = await BillingRepository.get_coupon(db, code)
        if coupon is None or not coupon.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Coupon '{code}' is invalid or inactive.",
            )
        if coupon.expires_at and coupon.expires_at < datetime.now(timezone.utc):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Coupon has expired.")
        if coupon.used_count >= coupon.max_uses:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Coupon usage limit reached.")
        if coupon.applies_to_cycle not in ("all", billing_cycle):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Coupon '{coupon.code}' only applies to {coupon.applies_to_cycle} billing.",
            )

        plan = await BillingRepository.get_plan_by_slug(db, plan_slug)
        if plan is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found.")

        base_amount = plan.price_monthly_inr if billing_cycle == "monthly" else plan.price_annual_inr * 12
        discount_amount = round(base_amount * (coupon.discount_percent / 100.0))
        final_amount = max(0, base_amount - discount_amount)

        return {
            "valid": True,
            "code": coupon.code,
            "discount_percent": coupon.discount_percent,
            "original_amount_inr": base_amount,
            "discount_amount_inr": discount_amount,
            "final_amount_inr": final_amount,
        }
