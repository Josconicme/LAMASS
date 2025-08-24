# backend/app/models/job.py
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Literal, Dict, Any
from datetime import datetime
import uuid
from bson import ObjectId


# Use the same PyObjectId from peak.py
class PyObjectId(ObjectId):
    """Custom ObjectId field that works with Pydantic v2"""
    
    @classmethod
    def __get_pydantic_core_schema__(cls, source_type: Any, handler: Any):
        from pydantic_core import core_schema
        return core_schema.json_or_python_schema(
            json_schema=core_schema.str_schema(),
            python_schema=core_schema.union_schema([
                core_schema.is_instance_schema(ObjectId),
                core_schema.chain_schema([
                    core_schema.str_schema(),
                    core_schema.no_info_plain_validator_function(cls.validate),
                ])
            ]),
            serialization=core_schema.plain_serializer_function_ser_schema(
                lambda x: str(x)
            ),
        )

    @classmethod
    def __get_pydantic_json_schema__(cls, _core_schema, handler):
        from pydantic_core import core_schema
        return handler(core_schema.str_schema())

    @classmethod
    def validate(cls, v: Any) -> ObjectId:
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str):
            if not ObjectId.is_valid(v):
                raise ValueError("Invalid ObjectId")
            return ObjectId(v)
        raise ValueError("Invalid ObjectId")


class JobBase(BaseModel):
    """Base schema for a processing job."""
    name: str = Field(..., description="Human-readable name of the job")
    type: Literal["alignment", "normalization", "peak-detection", "export", "search"] = Field(
        ..., description="Job type"
    )
    status: Literal["pending", "running", "completed", "failed"] = Field(
        "pending", description="Current status of the job"
    )
    progress: int = Field(0, ge=0, le=100, description="Progress percentage")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    started_at: Optional[datetime] = None
    finished_at: Optional[datetime] = None
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = Field(
        default_factory=dict, description="Extra metadata (parameters, project ID, etc.)"
    )


class JobCreate(JobBase):
    """Schema for creating a new job (before execution)."""
    pass


class JobUpdate(BaseModel):
    """Schema for updating a job during execution."""
    status: Optional[Literal["pending", "running", "completed", "failed"]] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    started_at: Optional[datetime] = None
    finished_at: Optional[datetime] = None
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    updated_at: Optional[datetime] = Field(default_factory=datetime.utcnow)


class Job(JobBase):
    """Full job model returned to API clients."""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        json_schema_extra={
            "example": {
                "_id": "b6a7c1e2-3f2d-4d6a-8c3a-91b733dd4e11",
                "name": "Alignment Run #1",
                "type": "alignment",
                "status": "running",
                "progress": 35,
                "created_at": "2025-08-24T12:00:00Z",
                "started_at": "2025-08-24T12:05:00Z",
                "finished_at": None,
                "metadata": {"project_id": "proj_123", "parameters": {"tolerance": 0.01}},
            }
        }
    )


class JobInDB(JobBase):
    """Job model for database storage with MongoDB ObjectId."""
    
    model_config = ConfigDict(
        json_encoders={ObjectId: str},
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "name": "Peak Detection Job",
                "type": "peak-detection",
                "status": "completed",
                "progress": 100,
                "created_at": "2025-08-24T12:00:00Z",
                "started_at": "2025-08-24T12:05:00Z",
                "finished_at": "2025-08-24T12:15:00Z",
                "result": {"peaks_found": 150},
                "metadata": {"project_id": "proj_123"}
            }
        }
    )
    
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    updated_at: datetime = Field(default_factory=datetime.utcnow)