"""API v1 status endpoint."""

from fastapi import APIRouter

from app.core.config import settings

router = APIRouter(tags=["Status"])


@router.get("/status")
def api_status():
    """Return application name and backend status."""
    return {
        "application": "PropWise",
        "api": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
    }
