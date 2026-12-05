from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.controllers.subscription_controller import SubscriptionController
from src.database.connection import get_db
from src.database.models import User
from src.middleware.auth_middleware import get_current_user
from src.schemas.schemas import CreateOrderRequest, VerifyPaymentRequest

router = APIRouter(tags=["Subscriptions & Billing"])


@router.get("/subscriptions/plans")
async def get_plans(db: AsyncSession = Depends(get_db)):
    return await SubscriptionController.get_plans(db)


@router.get("/subscriptions/current")
async def get_current_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await SubscriptionController.get_current(current_user, db)


@router.get("/subscriptions/invoices")
async def get_invoices(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await SubscriptionController.list_invoices(current_user, db)


@router.post("/payments/create-order")
async def create_order(
    body: CreateOrderRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await SubscriptionController.create_order(body, current_user, db)


@router.post("/payments/verify")
async def verify_payment(
    body: VerifyPaymentRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await SubscriptionController.verify_payment(body, current_user, db)
