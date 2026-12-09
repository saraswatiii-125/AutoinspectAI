from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, text
from sqlalchemy.orm import relationship
from app.database import Base

class UserModel(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="customer")
    created_at = Column(
        DateTime,
        nullable=True,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None),
        server_default=text("CURRENT_TIMESTAMP"),
    )

    vehicles = relationship(
        "VehicleModel",
        back_populates="user",
        passive_deletes=True,
    )
    inspections = relationship(
        "InspectionModel",
        back_populates="user",
        passive_deletes=True,
    )

