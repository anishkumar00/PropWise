"""Backend application and database settings loaded from backend/.env."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL

# Points to D:\PropWise\backend regardless of package depth
BACKEND_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """Typed settings loaded from backend/.env."""

    APP_NAME: str = "PropWise API"
    APP_VERSION: str = "1.0.0"

    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "propwise"
    DB_USER: str = "your_postgres_username"
    DB_PASSWORD: str = "your_postgres_password"

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    def get_database_url(self) -> URL:
        """Build a SQLAlchemy URL for PostgreSQL using psycopg 3 without exposing secrets."""
        return URL.create(
            drivername="postgresql+psycopg",
            username=self.DB_USER,
            password=self.DB_PASSWORD,
            host=self.DB_HOST,
            port=self.DB_PORT,
            database=self.DB_NAME,
        )


settings = Settings()
