# backend/app/models/peak.py
from typing import List, Optional, Any
from pydantic import BaseModel, Field, ConfigDict
from pydantic import GetJsonSchemaHandler
from pydantic.json_schema import JsonSchemaValue
from pydantic_core import core_schema
from datetime import datetime
from bson import ObjectId

# -------------------------
# MongoDB ObjectId converter for Pydantic v2
# -------------------------
class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, source_type: Any, handler: Any) -> core_schema.CoreSchema:
        return core_schema.json_or_python_schema(
            json_schema=core_schema.str_schema(),
            python_schema=core_schema.is_instance_schema(ObjectId),
            serialization=core_schema.plain_serializer_function_ser_schema(lambda x: str(x)),
        )

    @classmethod
    def __get_pydantic_json_schema__(cls, _core_schema: core_schema.CoreSchema, handler: GetJsonSchemaHandler) -> JsonSchemaValue:
        return handler(core_schema.str_schema())

    @classmethod
    def validate(cls, v: Any) -> ObjectId:
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str) and ObjectId.is_valid(v):
            return ObjectId(v)
        raise ValueError("Invalid ObjectId")

# -------------------------
# Spectrum models
# -------------------------
class SpectrumPoint(BaseModel):
    mz: float
    intensity: float

class Spectrum(BaseModel):
    id: Optional[str] = None
    precursor_mz: Optional[float] = None
    collision_energy: Optional[float] = None
    points: Optional[List[SpectrumPoint]] = None

# -------------------------
# Chromatogram models
# -------------------------
class ChromatogramPoint(BaseModel):
    time: float
    intensity: float

# -------------------------
# Peak annotation
# -------------------------
class PeakAnnotation(BaseModel):
    compound_name: Optional[str] = None
    adduct: Optional[str] = None
    formula: Optional[str] = None
    score: Optional[float] = None
    database: Optional[str] = None

# -------------------------
# Peak base
# -------------------------
class PeakBase(BaseModel):
    project_id: Optional[str] = Field(None, description="Reference to project ID")
    name: Optional[str] = None
    retention_time: Optional[float] = None
    mz: Optional[float] = None
    intensity: Optional[float] = None
    ms_level: Optional[int] = 1
    polarity: Optional[str] = "positive"
    annotation: Optional[PeakAnnotation] = None
    spectrum: Optional[List[SpectrumPoint]] = None
    chromatogram: Optional[List[ChromatogramPoint]] = None

# -------------------------
# Request/Response models
# -------------------------
class PeakCreate(PeakBase):
    pass

class PeakUpdate(BaseModel):
    name: Optional[str] = None
    retention_time: Optional[float] = None
    mz: Optional[float] = None
    intensity: Optional[float] = None
    annotation: Optional[PeakAnnotation] = None
    spectrum: Optional[List[SpectrumPoint]] = None
    chromatogram: Optional[List[ChromatogramPoint]] = None

class PeakResponse(PeakBase):
    id: str
    created_at: datetime

# -------------------------
# MongoDB model
# -------------------------
class PeakInDB(PeakBase):
    model_config = ConfigDict(
        json_encoders={ObjectId: str},
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "project_id": "650e2f8b6a54ef8c4c1d2f1a",
                "name": "Peak_001",
                "retention_time": 5.23,
                "mz": 300.1234,
                "intensity": 105000.5,
                "ms_level": 1,
                "polarity": "positive",
                "annotation": {
                    "compound_name": "Lipid A",
                    "adduct": "[M+H]+",
                    "formula": "C15H31O2",
                    "score": 92.4,
                    "database": "LipidMaps"
                },
                "spectrum": [
                    {"mz": 100.123, "intensity": 500},
                    {"mz": 150.456, "intensity": 1200}
                ],
                "chromatogram": [
                    {"time": 1.2, "intensity": 200},
                    {"time": 1.4, "intensity": 500}
                ]
            }
        }
    )
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)

# -------------------------
# Alias for backward compatibility
# -------------------------
Peak = PeakInDB
x