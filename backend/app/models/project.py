# backend/app/models/project.py
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Any
from datetime import datetime
import uuid
from bson import ObjectId


def generate_uuid() -> str:
    """Helper to generate unique IDs for projects."""
    return str(uuid.uuid4())


# MongoDB ObjectId converter for Pydantic v2 (same as in other models)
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


class ProjectBase(BaseModel):
    """Base schema for a project."""
    name: str = Field(..., description="Project name (user friendly)")
    path: Optional[str] = Field(None, description="Filesystem or storage path")
    type: Optional[str] = Field(
        None,
        description="Type of analysis (lcms, gcms, dims, imms, lcimms, imaging)"
    )
    description: Optional[str] = Field(None, description="Project description")


class ProjectCreate(ProjectBase):
    """Schema for creating a project."""
    pass


class ProjectUpdate(BaseModel):
    """Schema for updating a project."""
    name: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    path: Optional[str] = None
    updated_at: Optional[datetime] = Field(default_factory=datetime.utcnow)


class ProjectInDB(ProjectBase):
    """Schema stored in MongoDB with ObjectId."""
    model_config = ConfigDict(
        json_encoders={ObjectId: str},
        populate_by_name=True,
        json_schema_extra={
            "example": {
                "name": "LC-MS Lipid Analysis",
                "path": "/projects/lipid_analysis_2024",
                "type": "lcms",
                "description": "Lipid profiling experiment",
                "created_at": "2024-01-15T14:30:00",
                "updated_at": "2024-01-15T14:30:00"
            }
        }
    )
    
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ProjectResponse(ProjectBase):
    """Response schema returned to frontend."""
    id: str
    created_at: datetime
    updated_at: datetime


class ProjectListResponse(BaseModel):
    """Response schema for listing projects."""
    projects: List[ProjectResponse]


# Aliases for backward compatibility and different naming conventions
Project = ProjectInDB
ProjectIn = ProjectCreate  # Alias for input/create operations
ProjectOut = ProjectResponse  # Alias for output/response operations