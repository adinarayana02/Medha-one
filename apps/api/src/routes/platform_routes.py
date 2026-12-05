from fastapi import APIRouter

from src.routes.platform_routers import router as platform_analytics_router
from src.routes.platform_user_routers import router as platform_users_router

platform_router = APIRouter()
platform_router.include_router(platform_analytics_router)
platform_router.include_router(platform_users_router)
