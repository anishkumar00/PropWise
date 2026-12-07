"""Central API v1 router."""

from fastapi import APIRouter

from app.api.v1 import recommend, status

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(status.router)
api_router.include_router(recommend.router)
