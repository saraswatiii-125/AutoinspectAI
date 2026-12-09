from pydantic import BaseModel, Field, ConfigDict, field_validator, model_validator
from typing import Optional, List, Literal


def _validate_non_blank(value: str, field_label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} cannot be blank or whitespace.")
    return cleaned


class BBoxSchema(BaseModel):
    x: float
    y: float
    w: float
    h: float


class DamageSchema(BaseModel):
    id: str
    part: str
    type: str
    severity: Literal["minor", "moderate", "severe"]
    confidence: float = Field(ge=0, le=100)
    cost_min: int = Field(ge=0, alias="costMin")
    cost_max: int = Field(ge=0, alias="costMax")
    recommendation: str
    bbox: BBoxSchema
    image_index: int = Field(ge=0, alias="imageIndex")

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        serialize_by_alias=True,
    )


class InspectionImageSchema(BaseModel):
    label: str
    url: str
    damages: List[str] = []

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        serialize_by_alias=True,
    )


class CreateInspectionRequestSchema(BaseModel):
    """Directly matches TypeScript CreateInspectionRequest contract."""
    id: Optional[str] = Field(None, min_length=1, max_length=100)
    vehicle_id: str = Field(min_length=1, max_length=100, alias="vehicleId")
    date: Optional[str] = Field(None, max_length=50)
    status: Optional[Literal["completed", "processing", "pending"]] = "completed"
    damages: Optional[List[DamageSchema]] = []
    images: Optional[List[InspectionImageSchema]] = []
    overall_score: Optional[int] = Field(80, ge=0, le=100, alias="overallScore")
    total_cost_min: Optional[int] = Field(0, ge=0, alias="totalCostMin")
    total_cost_max: Optional[int] = Field(0, ge=0, alias="totalCostMax")
    ai_insights: Optional[List[str]] = Field(default=[], alias="aiInsights")
    detection_count: Optional[int] = Field(None, ge=0, alias="detectionCount")
    filename: Optional[str] = Field(None, max_length=255)
    original_image_url: Optional[str] = Field(None, max_length=2000, alias="originalImageUrl")
    annotated_image_url: Optional[str] = Field(None, max_length=2000, alias="annotatedImageUrl")
    note: Optional[str] = Field(None, max_length=2000)

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        serialize_by_alias=True,
        extra="forbid",
    )

    @field_validator("vehicle_id")
    @classmethod
    def validate_vehicle_id(cls, v: str) -> str:
        return _validate_non_blank(v, "vehicleId")

    @field_validator("id")
    @classmethod
    def validate_optional_id(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return _validate_non_blank(v, "id")

    @field_validator("date")
    @classmethod
    def strip_optional_date(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned if cleaned else None

    @model_validator(mode="after")
    def validate_cost_bounds(self) -> "CreateInspectionRequestSchema":
        min_cost = self.total_cost_min or 0
        max_cost = self.total_cost_max or 0
        if max_cost > 0 and min_cost > max_cost:
            raise ValueError("totalCostMin cannot exceed totalCostMax.")
        return self


class UpdateInspectionRequestSchema(BaseModel):
    """Schema for partial updates to an inspection record."""
    date: Optional[str] = Field(None, min_length=1, max_length=50)
    status: Optional[Literal["completed", "processing", "pending"]] = None
    damages: Optional[List[DamageSchema]] = None
    images: Optional[List[InspectionImageSchema]] = None
    overall_score: Optional[int] = Field(None, ge=0, le=100, alias="overallScore")
    total_cost_min: Optional[int] = Field(None, ge=0, alias="totalCostMin")
    total_cost_max: Optional[int] = Field(None, ge=0, alias="totalCostMax")
    ai_insights: Optional[List[str]] = Field(None, alias="aiInsights")
    detection_count: Optional[int] = Field(None, ge=0, alias="detectionCount")
    filename: Optional[str] = Field(None, max_length=255)
    original_image_url: Optional[str] = Field(None, max_length=2000, alias="originalImageUrl")
    annotated_image_url: Optional[str] = Field(None, max_length=2000, alias="annotatedImageUrl")
    note: Optional[str] = Field(None, max_length=2000)

    model_config = ConfigDict(
        populate_by_name=True,
        extra="forbid",
    )

    @field_validator("date")
    @classmethod
    def validate_optional_date(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        return _validate_non_blank(v, "date")

    @model_validator(mode="after")
    def validate_cost_bounds(self) -> "UpdateInspectionRequestSchema":
        if self.total_cost_min is not None and self.total_cost_max is not None:
            if self.total_cost_max > 0 and self.total_cost_min > self.total_cost_max:
                raise ValueError("totalCostMin cannot exceed totalCostMax.")
        return self


class InspectionResponse(BaseModel):
    """Directly matches TypeScript Inspection contract with exact camelCase JSON keys."""
    id: str
    inspection_uuid: Optional[str] = Field(default=None, alias="inspectionUuid")
    vehicle_id: Optional[str] = Field(default=None, alias="vehicleId")
    date: str
    status: Literal["completed", "processing", "pending"] = "completed"
    damages: List[DamageSchema] = []
    images: List[InspectionImageSchema] = []
    overall_score: int = Field(alias="overallScore")
    total_cost_min: int = Field(alias="totalCostMin")
    total_cost_max: int = Field(alias="totalCostMax")
    ai_insights: List[str] = Field(alias="aiInsights")
    detection_count: int = Field(default=0, alias="detectionCount")
    filename: Optional[str] = None
    original_image_url: Optional[str] = Field(default=None, alias="originalImageUrl")
    annotated_image_url: Optional[str] = Field(default=None, alias="annotatedImageUrl")
    note: Optional[str] = None

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        serialize_by_alias=True,
    )


