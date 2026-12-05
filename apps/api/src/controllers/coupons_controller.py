from sqlalchemy.ext.asyncio import AsyncSession

from src.schemas.schemas import ValidateCouponRequest
from src.services.coupon_service import CouponService


class CouponsController:
    @staticmethod
    async def validate(body: ValidateCouponRequest, db: AsyncSession) -> dict:
        return await CouponService.validate_coupon(
            db,
            code=body.code,
            plan_slug=body.plan_slug,
            billing_cycle=body.billing_cycle,
        )
