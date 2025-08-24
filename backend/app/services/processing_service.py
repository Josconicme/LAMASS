# backend/app/services/processing_service.py

from typing import Dict, Any, List, Optional
from datetime import datetime
import os
import numpy as np
from ..db.repositories.jobs_repo import JobsRepository
from ..db.repositories.projects_repo import ProjectsRepository

# Ensure exports directory exists
os.makedirs("exports", exist_ok=True)

class ProcessingService:
    def __init__(self, jobs_repo: JobsRepository, projects_repo: ProjectsRepository):
        self.jobs_repo = jobs_repo
        self.projects_repo = projects_repo

    # -------------------------------
    # Peak detection
    # -------------------------------
    async def detect_peaks(self, project_id: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """Simulate or run peak detection on project files"""
        job = await self.jobs_repo.create_job(
            project_id=project_id, 
            job_type="peak_detection",
            status="running"
        )

        # TODO: implement actual peak detection
        # Here we simulate some dummy peaks
        peaks = [
            {"mz": 100.1, "rt": 5.2, "intensity": 12345},
            {"mz": 250.5, "rt": 10.8, "intensity": 6789},
        ]

        # Save results to project
        await self.projects_repo.add_results(project_id, {"peaks": peaks})

        await self.jobs_repo.update_job(job["_id"], status="completed")
        return {"job_id": str(job["_id"]), "results": peaks}

    # -------------------------------
    # Alignment
    # -------------------------------
    async def align(self, project_id: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """Align chromatograms across multiple files"""
        job = await self.jobs_repo.create_job(
            project_id=project_id, 
            job_type="alignment",
            status="running"
        )

        # TODO: real alignment (DTW, COW, etc.)
        aligned_results = {"alignment_score": 0.95, "files": ["sample1", "sample2"]}

        await self.projects_repo.add_results(project_id, {"alignment": aligned_results})
        await self.jobs_repo.update_job(job["_id"], status="completed")

        return {"job_id": str(job["_id"]), "results": aligned_results}

    # -------------------------------
    # Normalization
    # -------------------------------
    async def normalize(self, project_id: str, method: str = "TIC") -> Dict[str, Any]:
        """Normalize peak intensities"""
        job = await self.jobs_repo.create_job(
            project_id=project_id, 
            job_type="normalization",
            status="running"
        )

        # Dummy intensities
        raw_intensities = np.array([1000, 5000, 2000, 800])
        if method == "TIC":
            norm = raw_intensities / np.sum(raw_intensities)
        elif method == "log":
            norm = np.log1p(raw_intensities)
        else:
            norm = raw_intensities

        results = norm.tolist()

        await self.projects_repo.add_results(project_id, {"normalization": results})
        await self.jobs_repo.update_job(job["_id"], status="completed")

        return {"job_id": str(job["_id"]), "results": results}

    # -------------------------------
    # Export results
    # -------------------------------
    async def export_results(self, project_id: str, format: str = "csv") -> Dict[str, Any]:
        """Export analysis results in CSV/JSON format"""
        job = await self.jobs_repo.create_job(
            project_id=project_id, 
            job_type="export",
            status="running"
        )

        project = await self.projects_repo.get_project(project_id)
        results = project.get("results", {})

        try:
            if format == "csv":
                # Convert to CSV string
                import pandas as pd
                df = pd.DataFrame(results.get("peaks", []))
                file_path = f"exports/{project_id}_results.csv"
                df.to_csv(file_path, index=False)
            else:
                import json
                file_path = f"exports/{project_id}_results.json"
                with open(file_path, "w") as f:
                    json.dump(results, f, indent=2)
            
            await self.jobs_repo.update_job(job["_id"], status="completed")
            return {"job_id": str(job["_id"]), "export_file": file_path}
            
        except Exception as e:
            await self.jobs_repo.update_job(job["_id"], status="failed")
            raise e


# Global instances for backward compatibility
_jobs_repo = None
_projects_repo = None

async def get_repositories():
    """Initialize repositories for backward compatibility"""
    global _jobs_repo, _projects_repo
    if _jobs_repo is None or _projects_repo is None:
        from ..db.database import get_database
        db = await get_database()
        from ..db.repositories.jobs_repo import JobsRepository
        from ..db.repositories.projects_repo import ProjectsRepository
        _jobs_repo = JobsRepository(db)
        _projects_repo = ProjectsRepository(db)
    return _jobs_repo, _projects_repo

async def run_alignment(project_id: str, params: Dict[str, Any]) -> Dict[str, Any]:
    """Wrapper function for backward compatibility"""
    jobs_repo, projects_repo = await get_repositories()
    service = ProcessingService(jobs_repo, projects_repo)
    return await service.align(project_id, params)

async def run_normalization(project_id: str, method: str = "TIC") -> Dict[str, Any]:
    """Wrapper function for backward compatibility"""
    jobs_repo, projects_repo = await get_repositories()
    service = ProcessingService(jobs_repo, projects_repo)
    return await service.normalize(project_id, method)