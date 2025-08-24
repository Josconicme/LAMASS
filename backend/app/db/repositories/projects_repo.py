# backend/app/db/repositories/projects_repo.py

from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.project import ProjectIn, ProjectOut, ProjectUpdate


class ProjectsRepository:
    """MongoDB repository for managing projects collection."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.collection = db.get_collection("projects")

    # ----------------------
    # CREATE
    # ----------------------
    async def create_project(self, project: ProjectIn) -> ProjectOut:
        project_dict = project.dict()
        project_dict["created_at"] = datetime.utcnow()
        project_dict["updated_at"] = datetime.utcnow()

        result = await self.collection.insert_one(project_dict)
        project_out = ProjectOut(
            id=str(result.inserted_id),
            **project_dict
        )
        return project_out

    # ----------------------
    # READ
    # ----------------------
    async def get_project_by_id(self, project_id: str) -> Optional[ProjectOut]:
        doc = await self.collection.find_one({"_id": ObjectId(project_id)})
        if doc:
            return ProjectOut(id=str(doc["_id"]), **doc)
        return None

    async def list_projects(self, limit: int = 20, skip: int = 0) -> List[ProjectOut]:
        cursor = self.collection.find().skip(skip).limit(limit).sort("created_at", -1)
        projects = []
        async for doc in cursor:
            projects.append(ProjectOut(id=str(doc["_id"]), **doc))
        return projects

    # ----------------------
    # UPDATE
    # ----------------------
    async def update_project(self, project_id: str, project: ProjectUpdate) -> Optional[ProjectOut]:
        update_data = {k: v for k, v in project.dict(exclude_unset=True).items()}
        update_data["updated_at"] = datetime.utcnow()

        result = await self.collection.find_one_and_update(
            {"_id": ObjectId(project_id)},
            {"$set": update_data},
            return_document=True
        )
        if result:
            return ProjectOut(id=str(result["_id"]), **result)
        return None

    # ----------------------
    # DELETE
    # ----------------------
    async def delete_project(self, project_id: str) -> bool:
        result = await self.collection.delete_one({"_id": ObjectId(project_id)})
        return result.deleted_count > 0
