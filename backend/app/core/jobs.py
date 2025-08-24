# backend/app/core/jobs.py
import uuid
import asyncio
from typing import Dict, Any, Optional
from datetime import datetime
from enum import Enum


class JobStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class Job:
    """Represents a background job (processing, analysis, export, etc.)"""

    def __init__(self, job_type: str, params: Optional[Dict[str, Any]] = None):
        self.id: str = str(uuid.uuid4())
        self.type: str = job_type
        self.params: Dict[str, Any] = params or {}
        self.status: JobStatus = JobStatus.PENDING
        self.progress: int = 0  # 0–100 %
        self.result: Optional[Dict[str, Any]] = None
        self.error: Optional[str] = None
        self.created_at: datetime = datetime.utcnow()
        self.updated_at: datetime = datetime.utcnow()

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "type": self.type,
            "params": self.params,
            "status": self.status,
            "progress": self.progress,
            "result": self.result,
            "error": self.error,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }


class JobManager:
    """Simple in-memory job manager. Can be swapped with Redis or Mongo later."""

    def __init__(self):
        self.jobs: Dict[str, Job] = {}

    def create_job(self, job_type: str, params: Optional[Dict[str, Any]] = None) -> Job:
        job = Job(job_type, params)
        self.jobs[job.id] = job
        return job

    def get_job(self, job_id: str) -> Optional[Job]:
        return self.jobs.get(job_id)

    def list_jobs(self) -> Dict[str, Dict[str, Any]]:
        return {job_id: job.to_dict() for job_id, job in self.jobs.items()}

    def update_progress(self, job_id: str, progress: int):
        job = self.jobs.get(job_id)
        if job:
            job.progress = progress
            job.status = JobStatus.RUNNING
            job.updated_at = datetime.utcnow()

    def complete_job(self, job_id: str, result: Optional[Dict[str, Any]] = None):
        job = self.jobs.get(job_id)
        if job:
            job.status = JobStatus.COMPLETED
            job.progress = 100
            job.result = result
            job.updated_at = datetime.utcnow()

    def fail_job(self, job_id: str, error: str):
        job = self.jobs.get(job_id)
        if job:
            job.status = JobStatus.FAILED
            job.error = error
            job.updated_at = datetime.utcnow()


# Global job manager instance
job_manager = JobManager()


# Example background runner (simulate long task)
async def run_analysis_job(job_id: str, duration: int = 10):
    """
    Simulates a background analysis job that updates progress over time.
    Replace this with actual MSDIAL analysis logic.
    """
    job = job_manager.get_job(job_id)
    if not job:
        return

    try:
        job.status = JobStatus.RUNNING
        for i in range(1, 11):
            await asyncio.sleep(duration / 10)  # simulate work
            job_manager.update_progress(job_id, i * 10)
        # Simulated result
        result = {"message": f"{job.type} completed successfully."}
        job_manager.complete_job(job_id, result)
    except Exception as e:
        job_manager.fail_job(job_id, str(e))
