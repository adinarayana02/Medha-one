from fastapi import APIRouter

from src.routes.app_routers import ai_router, coding_router, history_router, resume_router
from src.routes.auth_routers import router as auth_router
from src.routes.coupons_routers import router as coupons_router
from src.routes.credits_routers import router as credits_router
from src.routes.dashboard_routers import router as dashboard_router
from src.routes.notification_routers import router as notification_router
from src.routes.streaks_routers import router as streaks_router
from src.routes.subscription_routers import router as subscription_router
from src.routes.users_routers import router as users_router

app_router = APIRouter()
app_router.include_router(auth_router)
app_router.include_router(users_router)
app_router.include_router(credits_router)
app_router.include_router(dashboard_router)
app_router.include_router(streaks_router)
app_router.include_router(ai_router)
app_router.include_router(coding_router)
app_router.include_router(resume_router)
app_router.include_router(history_router)
app_router.include_router(subscription_router)
app_router.include_router(coupons_router)
app_router.include_router(notification_router)
