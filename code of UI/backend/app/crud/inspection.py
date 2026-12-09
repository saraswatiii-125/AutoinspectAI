import secrets
import time
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.inspection import InspectionModel
from app.models.vehicle import VehicleModel
from app.schemas.common import DeleteResponse
from app.schemas.inspection import (
    CreateInspectionRequestSchema,
    UpdateInspectionRequestSchema,
    InspectionResponse,
    DamageSchema,
    InspectionImageSchema,
)

VALID_STATUSES = {"completed", "processing", "pending"}

ALLOWED_INSPECTION_UPDATE_FIELDS = {
    "date",
    "status",
    "overall_score",
    "total_cost_min",
    "total_cost_max",
    "damages",
    "images",
    "ai_insights",
    "detection_count",
    "filename",
    "original_image_url",
    "annotated_image_url",
    "note",
}


def to_inspection_response(insp: InspectionModel) -> InspectionResponse:
    """Helper to convert InspectionModel to InspectionResponse with exact camelCase JSON keys."""
    damages_list = [
        DamageSchema.model_validate(d) if isinstance(d, dict) else d
        for d in (insp.damages or [])
    ]
    images_list = [
        InspectionImageSchema.model_validate(img) if isinstance(img, dict) else img
        for img in (insp.images or [])
    ]
    safe_status = insp.status if insp.status in VALID_STATUSES else "completed"

    return InspectionResponse(
        id=insp.id,
        inspectionUuid=insp.inspection_id,
        vehicleId=insp.vehicle_id,
        date=insp.date,
        status=safe_status,
        damages=damages_list,
        images=images_list,
        overallScore=insp.overall_score if insp.overall_score is not None else 80,
        totalCostMin=insp.total_cost_min if insp.total_cost_min is not None else 0,
        totalCostMax=insp.total_cost_max if insp.total_cost_max is not None else 0,
        aiInsights=insp.ai_insights or [],
        detectionCount=insp.detection_count if insp.detection_count is not None else len(damages_list),
        filename=insp.filename,
        originalImageUrl=insp.original_image_url,
        annotatedImageUrl=insp.annotated_image_url,
        note=insp.note,
    )


def _sync_parent_vehicle(db: Session, vehicle_id: Optional[str]) -> None:
    """Re-synchronizes parent vehicle health_score and latest_inspection_date from its latest inspection."""
    if not vehicle_id:
        return
    parent_vehicle = db.query(VehicleModel).filter(VehicleModel.id == vehicle_id).first()
    if not parent_vehicle:
        return

    latest_insp = (
        db.query(InspectionModel)
        .filter(InspectionModel.vehicle_id == vehicle_id)
        .order_by(InspectionModel.date.desc(), InspectionModel.created_at.desc())
        .first()
    )
    if latest_insp:
        parent_vehicle.health_score = (
            latest_insp.overall_score if latest_insp.overall_score is not None else 80
        )
        parent_vehicle.latest_inspection_date = latest_insp.date
    else:
        parent_vehicle.health_score = 100
        parent_vehicle.latest_inspection_date = None
    db.add(parent_vehicle)


def get_inspections(
    db: Session,
    vehicle_id: Optional[str] = None,
    user_id: Optional[int] = None,
    status_filter: Optional[str] = None,
) -> List[InspectionModel]:
    query = db.query(InspectionModel)
    if user_id is not None:
        query = query.join(
            VehicleModel,
            InspectionModel.vehicle_id == VehicleModel.id,
        ).filter(VehicleModel.user_id == user_id)
    if vehicle_id and isinstance(vehicle_id, str):
        query = query.filter(InspectionModel.vehicle_id == vehicle_id)
    if status_filter and isinstance(status_filter, str):
        query = query.filter(InspectionModel.status == status_filter)
    return query.order_by(InspectionModel.date.desc(), InspectionModel.created_at.desc()).all()


def get_inspection(
    db: Session,
    inspection_id: str,
    user_id: Optional[int] = None,
) -> Optional[InspectionModel]:
    query = db.query(InspectionModel).filter(InspectionModel.id == inspection_id)
    if user_id is not None:
        query = query.join(
            VehicleModel,
            InspectionModel.vehicle_id == VehicleModel.id,
        ).filter(VehicleModel.user_id == user_id)
    return query.first()


def create_inspection(
    db: Session,
    inspection_in: CreateInspectionRequestSchema,
    custom_id: Optional[str] = None,
    user_id: Optional[int] = None,
) -> InspectionModel:
    new_id = custom_id.strip() if custom_id else f"i_{int(time.time() * 1000)}_{secrets.token_hex(2)}"
    inspection_uuid = str(uuid.uuid4())
    date_str = inspection_in.date or datetime.now(timezone.utc).strftime("%Y-%m-%d")

    damages_data = [d.model_dump(by_alias=True) for d in (inspection_in.damages or [])]
    images_data = [img.model_dump(by_alias=True) for img in (inspection_in.images or [])]

    # Calculate total costs if not explicitly provided
    total_min = inspection_in.total_cost_min if inspection_in.total_cost_min is not None else 0
    total_max = inspection_in.total_cost_max if inspection_in.total_cost_max is not None else 0
    if total_min == 0 and damages_data:
        total_min = sum(d.get("costMin", 0) for d in damages_data)
    if total_max == 0 and damages_data:
        total_max = sum(d.get("costMax", 0) for d in damages_data)

    overall_score = (
        inspection_in.overall_score if inspection_in.overall_score is not None else 80
    )
    detection_count = (
        inspection_in.detection_count
        if inspection_in.detection_count is not None
        else len(damages_data)
    )

    db_inspection = InspectionModel(
        id=new_id,
        inspection_id=inspection_uuid,
        vehicle_id=inspection_in.vehicle_id.strip(),
        user_id=user_id,
        date=date_str,
        status=inspection_in.status or "completed",
        overall_score=overall_score,
        total_cost_min=total_min,
        total_cost_max=total_max,
        estimated_cost_min=float(total_min),
        estimated_cost_max=float(total_max),
        detection_count=detection_count,
        filename=inspection_in.filename,
        original_image_url=inspection_in.original_image_url,
        annotated_image_url=inspection_in.annotated_image_url,
        note=inspection_in.note,
        damages=damages_data,
        images=images_data,
        ai_insights=inspection_in.ai_insights or [],
    )
    try:
        db.add(db_inspection)
        db.flush()

        # Update parent vehicle's health score and latest inspection date
        parent_vehicle = db.query(VehicleModel).filter(VehicleModel.id == db_inspection.vehicle_id).first()
        if parent_vehicle:
            parent_vehicle.health_score = db_inspection.overall_score
            parent_vehicle.latest_inspection_date = db_inspection.date
            db.add(parent_vehicle)

        db.commit()
        db.refresh(db_inspection)
        return db_inspection
    except Exception:
        db.rollback()
        raise


def update_inspection(
    db: Session,
    db_inspection: InspectionModel,
    inspection_in: UpdateInspectionRequestSchema,
) -> InspectionModel:
    update_data = inspection_in.model_dump(exclude_unset=True)

    # Serialize nested models explicitly using camelCase aliases
    if "damages" in update_data and inspection_in.damages is not None:
        update_data["damages"] = [d.model_dump(by_alias=True) for d in inspection_in.damages]
        if "detection_count" not in update_data:
            update_data["detection_count"] = len(update_data["damages"])

    if "images" in update_data and inspection_in.images is not None:
        update_data["images"] = [img.model_dump(by_alias=True) for img in inspection_in.images]

    for field, value in update_data.items():
        if field in ALLOWED_INSPECTION_UPDATE_FIELDS and hasattr(db_inspection, field):
            setattr(db_inspection, field, value)

    # Keep estimated_cost_min/max aligned with total_cost_min/max
    if "total_cost_min" in update_data:
        db_inspection.estimated_cost_min = (
            float(db_inspection.total_cost_min)
            if db_inspection.total_cost_min is not None
            else None
        )
    if "total_cost_max" in update_data:
        db_inspection.estimated_cost_max = (
            float(db_inspection.total_cost_max)
            if db_inspection.total_cost_max is not None
            else None
        )

    try:
        db.add(db_inspection)
        db.flush()
        _sync_parent_vehicle(db, db_inspection.vehicle_id)
        db.commit()
        db.refresh(db_inspection)
        return db_inspection
    except Exception:
        db.rollback()
        raise


def delete_inspection(db: Session, db_inspection: InspectionModel) -> DeleteResponse:
    """
    Safely deletes an inspection and recalculates parent vehicle health score
    and latest inspection date in the same transaction.
    """
    insp_id = db_inspection.id
    parent_vehicle_id = db_inspection.vehicle_id
    try:
        db.delete(db_inspection)
        db.flush()
        _sync_parent_vehicle(db, parent_vehicle_id)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return DeleteResponse(
        success=True,
        id=insp_id,
        message="Inspection deleted successfully",
    )
