from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base

class VehicleModel(Base):
    __tablename__ = "vehicles"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    owner_id = Column(UUID(as_uuid=False), nullable=True)
    code = Column(String, nullable=True)
    make = Column(String, nullable=False)
    model = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    registration = Column(String, nullable=False, unique=True, index=True)
    color = Column(String, nullable=False)
    image = Column(String, nullable=False)
    image_url = Column(String, nullable=True)
    health_score = Column(Integer, nullable=True, default=100)
    latest_inspection_date = Column(String, nullable=True)

    created_at = Column(
        DateTime,
        nullable=True,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None),
        server_default=text("CURRENT_TIMESTAMP"),
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=True,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        server_default=text("timezone('utc'::text, now())"),
    )

    user = relationship("UserModel", back_populates="vehicles")

    # Cascading deletion: deleting a vehicle automatically deletes all associated inspections
    inspections = relationship(
        "InspectionModel",
        back_populates="vehicle",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
