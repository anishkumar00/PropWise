"""SQLAlchemy 2.x database engine, session management, and health check."""

from typing import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings

engine = create_engine(
    settings.get_database_url(),
    pool_pre_ping=True,
    future=True,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    class_=Session,
)


class Base(DeclarativeBase):
    """Base class for future SQLAlchemy ORM models."""


def get_db() -> Generator[Session, None, None]:
    """Yield a database session per request and close it safely."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_connection() -> tuple[bool, str]:
    """Verify PostgreSQL connectivity using a lightweight SELECT 1 query."""
    if (
        settings.DB_USER == "your_postgres_username"
        or settings.DB_PASSWORD == "your_postgres_password"
    ):
        return False, "PostgreSQL credentials are not configured in backend/.env yet."

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True, "PostgreSQL connection successful."
    except Exception as exc:
        # Return only the exception class name to avoid leaking connection strings/secrets.
        return False, f"PostgreSQL connection failed ({type(exc).__name__})."
