"""PropWise FastAPI application entrypoint."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.database import check_db_connection
from app.services.recommender import (
    RecommenderInitializationError,
    initialize_recommender,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize ML services once on application startup."""
    try:
        initialize_recommender()
    except RecommenderInitializationError:
        # Logged inside initialize_recommender; /recommend endpoints will return 503.
        pass
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Real Estate Platform",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to PropWise Backend!",
        "status": "Running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "PropWise",
    }


@app.get("/health/db")
def database_health_check():
    """Verify connectivity to the PostgreSQL database."""
    ok, detail = check_db_connection()
    if ok:
        return {
            "status": "connected",
            "database": settings.DB_NAME,
            "host": settings.DB_HOST,
            "port": settings.DB_PORT,
            "detail": detail,
        }
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "status": "disconnected",
            "database": settings.DB_NAME,
            "detail": detail,
        },
    )
