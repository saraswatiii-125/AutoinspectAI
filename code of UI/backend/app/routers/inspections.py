from typing import List, Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import UserModel
from app.schemas.common import DeleteResponse
from app.schemas.inspection import (
    CreateInspectionRequestSchema,
    UpdateInspectionRequestSchema,
    InspectionResponse,
)
from app.crud.inspection import (
    get_inspections,
    get_inspection,
    create_inspection,
    update_inspection,
    delete_inspection,
    to_inspection_response,
)
from app.crud.vehicle import get_vehicle

router = APIRouter(prefix="/api/inspections", tags=["Inspections"])


def _check_role(user: UserModel) -> None:
    if user.role not in ("admin", "customer"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Invalid or unauthorized role.",
        )


def _fetch_owned_inspection(
    db: Session,
    inspection_id: str,
    current_user: UserModel,
):
    if current_user.role == "admin":
        db_inspection = get_inspection(db, inspection_id)
    else:
        db_inspection = get_inspection(db, inspection_id, user_id=current_user.id)

    if not db_inspection:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Inspection with ID '{inspection_id}' not found",
        )
    return db_inspection


@router.get("", response_model=List[InspectionResponse])
def list_inspections(
    vehicle_id: Optional[str] = Query(None, alias="vehicleId"),
    status_filter: Optional[Literal["completed", "processing", "pending"]] = Query(
        None, alias="status"
    ),
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """Fetch inspection history with authentication, ownership enforcement, and optional filters."""
    _check_role(current_user)
    filter_id = vehicle_id if isinstance(vehicle_id, str) else None
    filter_status = status_filter if isinstance(status_filter, str) else None

    if current_user.role == "admin":
        inspections = get_inspections(
            db,
            vehicle_id=filter_id,
            status_filter=filter_status,
        )
    else:
        inspections = get_inspections(
            db,
            vehicle_id=filter_id,
            user_id=current_user.id,
            status_filter=filter_status,
        )

    return [to_inspection_response(i) for i in inspections]


@router.get("/{inspection_id}", response_model=InspectionResponse)
def read_inspection(
    inspection_id: str,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """Fetch a single inspection by ID with authentication and ownership enforcement."""
    _check_role(current_user)
    db_inspection = _fetch_owned_inspection(db, inspection_id, current_user)
    return to_inspection_response(db_inspection)


@router.post("", response_model=InspectionResponse, status_code=status.HTTP_201_CREATED)
def add_inspection(
    inspection_in: CreateInspectionRequestSchema,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """Create a new inspection linked to a vehicle with ownership verification."""
    _check_role(current_user)

    if inspection_in.id is not None:
        existing_id = get_inspection(db, inspection_in.id)
        if existing_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Inspection with ID '{inspection_in.id}' already exists",
            )

    if current_user.role == "admin":
        parent_vehicle = get_vehicle(db, inspection_in.vehicle_id)
    else:
        parent_vehicle = get_vehicle(db, inspection_in.vehicle_id, user_id=current_user.id)

    if not parent_vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Target vehicle with ID '{inspection_in.vehicle_id}' not found",
        )

    try:
        db_inspection = create_inspection(
            db,
            inspection_in,
            custom_id=inspection_in.id,
            user_id=current_user.id,
        )
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Inspection could not be created due to a duplicate ID or constraint conflict.",
        )
    return to_inspection_response(db_inspection)


def _apply_inspection_update(
    inspection_id: str,
    inspection_in: UpdateInspectionRequestSchema,
    db: Session,
    current_user: UserModel,
) -> InspectionResponse:
    _check_role(current_user)
    db_inspection = _fetch_owned_inspection(db, inspection_id, current_user)

    # Validate merged cost bounds (when only min or only max is supplied)
    merged_min = (
        inspection_in.total_cost_min
        if inspection_in.total_cost_min is not None
        else (db_inspection.total_cost_min or 0)
    )
    merged_max = (
        inspection_in.total_cost_max
        if inspection_in.total_cost_max is not None
        else (db_inspection.total_cost_max or 0)
    )
    if merged_max > 0 and merged_min > merged_max:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="totalCostMin cannot exceed totalCostMax.",
        )

    try:
        updated = update_inspection(db, db_inspection, inspection_in)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Inspection could not be updated due to a database constraint conflict.",
        )
    return to_inspection_response(updated)


@router.put("/{inspection_id}", response_model=InspectionResponse)
def edit_inspection(
    inspection_id: str,
    inspection_in: UpdateInspectionRequestSchema,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """Update an existing inspection with ownership enforcement."""
    return _apply_inspection_update(inspection_id, inspection_in, db, current_user)


@router.patch("/{inspection_id}", response_model=InspectionResponse)
def patch_inspection(
    inspection_id: str,
    inspection_in: UpdateInspectionRequestSchema,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """Partially update an existing inspection (e.g., status transition) with ownership enforcement."""
    return _apply_inspection_update(inspection_id, inspection_in, db, current_user)


@router.delete("/{inspection_id}", response_model=DeleteResponse)
def remove_inspection(
    inspection_id: str,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user),
):
    """Safely delete an inspection with ownership enforcement."""
    _check_role(current_user)
    db_inspection = _fetch_owned_inspection(db, inspection_id, current_user)

    try:
        return delete_inspection(db, db_inspection)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to delete inspection due to a database constraint conflict.",
        )
