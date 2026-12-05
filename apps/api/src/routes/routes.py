from fastapi import APIRouter

from src.config.settings import settings
from src.routes.app_routes import app_router
from src.routes.health_routers import router as health_router
from src.routes.platform_routes import platform_router

root_router = APIRouter()
root_router.include_router(health_router)
root_router.include_router(app_router, prefix=settings.API_V1_STR)
root_router.include_router(platform_router, prefix=settings.API_V1_STR)
