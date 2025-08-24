# backend/app/api/projects.py
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi.responses import JSONResponse
from typing import List
from datetime import datetime
import uuid
import shutil
import os
from app.models.project import ProjectInDB as Project, ProjectCreate
from app.database import get_projects_collection  # Add this line


router = APIRouter(prefix="/projects", tags=["Projects"])

UPLOAD_DIR = "uploads/projects"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.get("/recent", response_model=List[Project])
async def get_recent_projects(collection=Depends(get_projects_collection)):
    """
    Return the 5 most recent projects (sorted by created_at).
    """
    projects_cursor = collection.find().sort("created_at", -1).limit(5)
    projects = [Project(**p) for p in await projects_cursor.to_list(length=5)]
    return projects


@router.get("/", response_model=List[Project])
async def list_all_projects(collection=Depends(get_projects_collection)):
    """
    Return all projects stored in the DB.
    """
    cursor = collection.find().sort("created_at", -1)
    projects = [Project(**p) for p in await cursor.to_list(length=100)]
    return projects


@router.post("/", response_model=Project)
async def create_project(project_data: ProjectCreate, collection=Depends(get_projects_collection)):
    """
    Create a new project entry in the DB.
    """
    project = Project(
        id=str(uuid.uuid4()),
        name=project_data.name,
        path=project_data.path or f"/projects/{project_data.name}",
        created_at=datetime.utcnow().isoformat(),
        type=project_data.type,
    )
    await collection.insert_one(project.dict())
    return project


@router.post("/upload")
async def upload_project(file: UploadFile = File(...), collection=Depends(get_projects_collection)):
    """
    Upload a project file (zip, raw, etc.) and store entry in DB.
    """
    try:
        file_id = str(uuid.uuid4())
        file_ext = os.path.splitext(file.filename)[1]
        saved_path = os.path.join(UPLOAD_DIR, f"{file_id}{file_ext}")

        # Save file
        with open(saved_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Store project entry
        project = Project(
            id=file_id,
            name=file.filename,
            path=saved_path,
            created_at=datetime.utcnow().isoformat(),
            type="uploaded",
        )
        await collection.insert_one(project.dict())

        return {"message": "File uploaded successfully", "project": project.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{project_id}", response_model=Project)
async def load_project(project_id: str, collection=Depends(get_projects_collection)):
    """
    Load an existing project by ID.
    """
    project = await collection.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return Project(**project)


@router.delete("/{project_id}")
async def delete_project(project_id: str, collection=Depends(get_projects_collection)):
    """
    Delete a project by ID.
    """
    result = await collection.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": f"Project {project_id} deleted successfully"}
