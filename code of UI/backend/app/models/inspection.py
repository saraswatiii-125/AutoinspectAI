from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from app.database import Base

class InspectionModel(Base):
    __tablename__ = "inspections"

    id = Column(String, primary_key=True, index=True)
    inspection_id = Column(String, unique=True, nullable=True)
    vehicle_id = Column(
        String,
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    date = Column(String, nullable=False)
    status = Column(String, nullable=True, default="completed", server_default=text("'completed'::text"))
    overall_score = Column(Integer, nullable=True, default=80, server_default=text("80"))
    total_cost_min = Column(Integer, nullable=True, default=0, server_default=text("0"))
    total_cost_max = Column(Integer, nullable=True, default=0, server_default=text("0"))
    estimated_cost_min = Column(Float, nullable=True)
    estimated_cost_max = Column(Float, nullable=True)
    detection_count = Column(Integer, nullable=True, default=0, server_default=text("0"))

    filename = Column(String, nullable=True)
    original_image_url = Column(String, nullable=True)
    annotated_image_url = Column(String, nullable=True)
    image_path = Column(String, nullable=True)
    image_name = Column(String, nullable=True)
    note = Column(String, nullable=True)

    # JSONB columns for nested structured data matching TypeScript contracts
    damages = Column(JSONB, nullable=True, default=list, server_default=text("'[]'::jsonb"))
    images = Column(JSONB, nullable=True, default=list, server_default=text("'[]'::jsonb"))
    ai_insights = Column(JSONB, nullable=True, default=list, server_default=text("'[]'::jsonb"))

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

    # Parent relationships back to vehicle and user
    vehicle = relationship("VehicleModel", back_populates="inspections")
    user = relationship("UserModel", back_populates="inspections")
