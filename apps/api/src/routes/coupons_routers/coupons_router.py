from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.coupons_controller import CouponsController
from src.database.connection import get_db
from src.schemas.schemas import ValidateCouponRequest

router = APIRouter(prefix="/coupons", tags=["Coupons"])


@router.post("/validate")
async def validate_coupon(body: ValidateCouponRequest, db: AsyncSession = Depends(get_db)):
    return await CouponsController.validate(body, db)
