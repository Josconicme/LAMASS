# backend/app/api/analysis.py
from fastapi import APIRouter, Query, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uuid
import datetime
import tempfile
import os


from app.services.processing_service import run_alignment, run_normalization
from app.services.spectrum_service import SpectrumService
from app.services.processing_service import ProcessingService
from app.services.peak_service import run_peak_detection



router = APIRouter(
    prefix="/analysis",
    tags=["analysis"],
)

# ------------------------------
# Models (schemas for responses)
# ------------------------------

class Peak(BaseModel):
    id: str
    mz: float
    rt: float
    intensity: float
    annotation: Optional[str] = None


class AlignmentResult(BaseModel):
    job_id: str
    status: str
    aligned_features: int


class NormalizationResult(BaseModel):
    job_id: str
    status: str
    normalized_features: int


class Spectrum(BaseModel):
    mz: List[float]
    intensity: List[float]
    title: Optional[str] = None


# ------------------------------
# Routes
# ------------------------------

@router.post("/peaks/detect", response_model=List[Peak])
async def detect_peaks(
    project_id: str = Query(..., description="Project ID"),
    file: UploadFile = File(...)
):
    """
    Detect peaks from an uploaded LC-MS/GC-MS data file.
    Equivalent to 'Peak Detection' panel in MSDIAL.
    """
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{file.filename}") as tmp:
            content = await file.read()
            tmp.write(content)
            temp_file_path = tmp.name
        
        try:
            # Run peak detection using the function we added
            peaks = await run_peak_detection(project_id, temp_file_path)
            
            # Convert Peak objects to the expected response format
            return [
                {
                    "id": peak.id,
                    "mz": peak.mz,
                    "rt": peak.rt,
                    "intensity": peak.intensity,
                    "annotation": getattr(peak, 'annotation', None)
                }
                for peak in peaks
            ]
        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
                
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/alignment/run", response_model=AlignmentResult)
async def run_alignment_job(project_id: str = Query(..., description="Project ID")):
    """
    Run alignment job on a project.
    Equivalent to 'Alignment Options' in MSDIAL.
    """
    try:
        job_id = str(uuid.uuid4())
        result = run_alignment(project_id, job_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/normalization/run", response_model=NormalizationResult)
async def run_normalization_job(project_id: str = Query(..., description="Project ID")):
    """
    Run normalization job on a project.
    Equivalent to 'Normalization Panel' in MSDIAL.
    """
    try:
        job_id = str(uuid.uuid4())
        result = run_normalization(project_id, job_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/spectrum/{feature_id}", response_model=Spectrum)
async def fetch_spectrum(feature_id: str):
    """
    Fetch MS/MS spectrum for a selected feature.
    Equivalent to spectrum viewer in MSDIAL.
    """
    try:
        spectrum = get_spectrum(feature_id)
        return spectrum
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))