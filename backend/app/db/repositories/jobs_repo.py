# backend/app/db/repositories/jobs_repo.py

from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from ..mongodb import get_database
from ...models.job import JobInDB, JobCreate, JobUpdate


class JobsRepository:
    """Repository for handling Job persistence in MongoDB."""

    def __init__(self, database: Optional[AsyncIOMotorDatabase] = None):
        self.database = database or get_database()
        self.collection = self.database.get_collection("jobs")

    async def create_job(self, job: JobCreate) -> JobInDB:
        """Insert a new job into MongoDB."""
        job_dict = job.dict()
        job_dict["status"] = "pending"
        job_dict["created_at"] = datetime.utcnow()
        job_dict["updated_at"] = datetime.utcnow()

        result = await self.collection.insert_one(job_dict)
        job_in_db = JobInDB(**job_dict, id=str(result.inserted_id))
        return job_in_db

    async def get_job(self, job_id: str) -> Optional[JobInDB]:
        """Fetch a single job by ID."""
        job = await self.collection.find_one({"_id": ObjectId(job_id)})
        if job:
            job["id"] = str(job["_id"])
            return JobInDB(**job)
        return None

    async def list_jobs(self, status: Optional[str] = None) -> List[JobInDB]:
        """List jobs, optionally filtered by status."""
        query = {}
        if status:
            query["status"] = status

        cursor = self.collection.find(query).sort("created_at", -1)
        jobs: List[JobInDB] = []
        async for job in cursor:
            job["id"] = str(job["_id"])
            jobs.append(JobInDB(**job))
        return jobs

    async def update_job(self, job_id: str, job_update: JobUpdate) -> Optional[JobInDB]:
        """Update a job's details."""
        update_dict = {k: v for k, v in job_update.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()

        result = await self.collection.find_one_and_update(
            {"_id": ObjectId(job_id)},
            {"$set": job_update},
            return_document=True,
        )
        if result:
            result["id"] = str(result["_id"])
            return JobInDB(**result)
        return None

    async def delete_job(self, job_id: str) -> bool:
        """Delete a job by ID."""
        result = await self.collection.delete_one({"_id": ObjectId(job_id)})
        return result.deleted_count == 1

    async def mark_job_completed(self, job_id: str, result_data: dict) -> Optional[JobInDB]:
        """Mark a job as completed with results."""
        job_update = {
            "status": "completed",
            "result": result_data,
            "updated_at": datetime.utcnow(),
        }
        result = await self.collection.find_one_and_update(
            {"_id": ObjectId(job_id)},
            {"$set": job_update},
            return_document=True,
        )
        if result:
            result["id"] = str(result["_id"])
            return JobInDB(**result)
        return None

    async def mark_job_failed(self, job_id: str, error_message: str) -> Optional[JobInDB]:
        """Mark a job as failed with error details."""
        job_update = {
            "status": "failed",
            "error": error_message,
            "updated_at": datetime.utcnow(),
        }
        result = await self.collection.find_one_and_update(
            {"_id": ObjectId(job_id)},
            {"$set": update_dict},
            return_document=True,
        )
        if result:
            result["id"] = str(result["_id"])
            return JobInDB(**result)
        return None