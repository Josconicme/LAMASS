# backend/app/api/processing.py
from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
import uuid
import datetime

from app.core.jobs import JobQueue
from app.db.repositories.jobs_repo import JobsRepository
from app.services.processing_service import (
    run_peak_detection,
    run_alignment,
    run_normalization,
)

router = APIRouter(prefix="/processing", tags=["Processing"])

# In-memory job queue (could be replaced with Celery or RQ later)
job_queue = JobQueue()
jobs_repo = JobsRepository()


# ------------------------------
# Pydantic Models
# ------------------------------

class ProcessingRequest(BaseModel):
    project_id: str
    parameters: Dict[str, Any]


class JobStatusResponse(BaseModel):
    job_id: str
    status: str
    progress: float
    started_at: Optional[str] = None
    finished_at: Optional[str] = None
    result: Optional[Dict[str, Any]] = None


# ------------------------------
# Endpoints
# ------------------------------

@router.post("/peak-detection", response_model=JobStatusResponse)
async def start_peak_detection(req: ProcessingRequest, background_tasks: BackgroundTasks):
    """Start a new peak detection job."""
    job_id = str(uuid.uuid4())
    job_data = {
        "job_id": job_id,
        "type": "peak-detection",
        "project_id": req.project_id,
        "status": "queued",
        "progress": 0.0,
        "started_at": datetime.datetime.utcnow().isoformat(),
        "finished_at": None,
        "result": None,
    }

    # Save to MongoDB
    await jobs_repo.create(job_data)

    # Add to background job queue
    background_tasks.add_task(
        job_queue.run_job,
        job_id,
        lambda: run_peak_detection(req.project_id, req.parameters),
    )

    return JobStatusResponse(**job_data)


@router.post("/alignment", response_model=JobStatusResponse)
async def start_alignment(req: ProcessingRequest, background_tasks: BackgroundTasks):
    """Start an alignment job."""
    job_id = str(uuid.uuid4())
    job_data = {
        "job_id": job_id,
        "type": "alignment",
        "project_id": req.project_id,
        "status": "queued",
        "progress": 0.0,
        "started_at": datetime.datetime.utcnow().isoformat(),
        "finished_at": None,
        "result": None,
    }

    await jobs_repo.create(job_data)

    background_tasks.add_task(
        job_queue.run_job,
        job_id,
        lambda: run_alignment(req.project_id, req.parameters),
    )

    return JobStatusResponse(**job_data)


@router.post("/normalization", response_model=JobStatusResponse)
async def start_normalization(req: ProcessingRequest, background_tasks: BackgroundTasks):
    """Start a normalization job."""
    job_id = str(uuid.uuid4())
    job_data = {
        "job_id": job_id,
        "type": "normalization",
        "project_id": req.project_id,
        "status": "queued",
        "progress": 0.0,
        "started_at": datetime.datetime.utcnow().isoformat(),
        "finished_at": None,
        "result": None,
    }

    await jobs_repo.create(job_data)

    background_tasks.add_task(
        job_queue.run_job,
        job_id,
        lambda: run_normalization(req.project_id, req.parameters),
    )

    return JobStatusResponse(**job_data)


@router.get("/status/{job_id}", response_model=JobStatusResponse)
async def get_job_status(job_id: str):
    """Check status of a running/completed job."""
    job = await jobs_repo.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobStatusResponse(**job)
