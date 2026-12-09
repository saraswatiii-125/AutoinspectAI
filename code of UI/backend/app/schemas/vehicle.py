from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import Optional, List


def _validate_non_blank(value: str, field_label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} cannot be blank or whitespace.")
    return cleaned


class VehicleBase(BaseModel):
    make: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=100)
    year: int = Field(ge=1900, le=2100)
    registration: str = Field(min_length=1, max_length=50)
    color: str = Field(min_length=1, max_length=50)
    image: str = Field(min_length=1, max_length=5000000)

    model_config = ConfigDict(extra="forbid")

    @field_validator("make", "model", "registration", "color", "image")
    @classmethod
    def strip_required_text(cls, v: str, info) -> str:
        return _validate_non_blank(v, info.field_name)


class VehicleCreate(VehicleBase):
    """Directly matches TypeScript CreateVehicleRequest contract."""
    id: Optional[str] = Field(None, min_length=1, max_length=100)

    @field_validator("id")
    @classmethod
    def strip_optional_id(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return _validate_non_blank(v, "id")


class VehicleUpdate(BaseModel):
    """Directly matches TypeScript UpdateVehicleRequest contract."""
    make: Optional[str] = Field(None, min_length=1, max_length=100)
    model: Optional[str] = Field(None, min_length=1, max_length=100)
    year: Optional[int] = Field(None, ge=1900, le=2100)
    registration: Optional[str] = Field(None, min_length=1, max_length=50)
    color: Optional[str] = Field(None, min_length=1, max_length=50)
    image: Optional[str] = Field(None, min_length=1, max_length=5000000)
    health_score: Optional[int] = Field(None, ge=0, le=100, alias="healthScore")
    latest_inspection_date: Optional[str] = Field(None, max_length=50, alias="latestInspectionDate")

    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    @field_validator("make", "model", "registration", "color", "image")
    @classmethod
    def strip_optional_text(cls, v: Optional[str], info) -> Optional[str]:
        if v is None:
            return None
        return _validate_non_blank(v, info.field_name)

    @field_validator("latest_inspection_date")
    @classmethod
    def strip_inspection_date(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned if cleaned else None


class VehicleResponse(BaseModel):
    """Directly matches TypeScript Vehicle contract with exact camelCase JSON keys."""
    id: str
    make: str = Field(max_length=100)
    model: str = Field(max_length=100)
    year: int = Field(ge=0, le=2100)  # Allows historical legacy record year=0
    registration: str = Field(max_length=50)
    color: str = Field(max_length=50)
    image: str = Field(max_length=5000000)
    inspections: List[str] = []
    health_score: int = Field(100, alias="healthScore")
    latest_inspection_date: Optional[str] = Field(None, alias="latestInspectionDate")

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        serialize_by_alias=True,
    )

