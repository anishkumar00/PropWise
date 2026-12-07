"""SQLAlchemy 2.x ORM model for real estate properties."""

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    Float,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Property(Base):
    """Represents a real estate property listing in PostgreSQL."""

    __tablename__ = "properties"
    __table_args__ = (
        CheckConstraint("status IN ('sale', 'rent')", name="ck_properties_status"),
        CheckConstraint("bhk >= 0", name="ck_properties_bhk_non_negative"),
        CheckConstraint("area > 0", name="ck_properties_area_positive"),
        CheckConstraint("price >= 0", name="ck_properties_price_non_negative"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    location: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    city: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    property_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    bhk: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    area: Mapped[float] = mapped_column(Float, nullable=False)
    price: Mapped[int] = mapped_column(BigInteger, nullable=False, index=True)
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="sale", index=True
    )
    furnishing: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    floor: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    property_age: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    def __repr__(self) -> str:
        return f"<Property id={self.id} title={self.title!r} city={self.city!r}>"
