# backend/app/core/files.py
import os
import shutil
import uuid
from pathlib import Path
from typing import Optional

from fastapi import UploadFile

# Base directory for file storage (e.g., uploaded projects, spectra, etc.)
BASE_STORAGE_DIR = Path(os.getenv("MSDIAL_STORAGE_DIR", "./storage")).resolve()

# Ensure storage directory exists
BASE_STORAGE_DIR.mkdir(parents=True, exist_ok=True)


def get_project_dir(project_id: str) -> Path:
    """
    Return the directory path for a given project ID.
    Creates the directory if it doesn't exist.
    """
    project_dir = BASE_STORAGE_DIR / "projects" / project_id
    project_dir.mkdir(parents=True, exist_ok=True)
    return project_dir


def save_upload_file(upload_file: UploadFile, destination: Path) -> str:
    """
    Save an uploaded file to the given destination.
    Returns the absolute file path.
    """
    try:
        with destination.open("wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
        return str(destination.resolve())
    finally:
        upload_file.file.close()


def store_file(
    project_id: str, upload_file: UploadFile, subfolder: Optional[str] = None
) -> str:
    """
    Store an uploaded file in the project directory.
    - project_id: Unique ID for the project
    - upload_file: File uploaded via FastAPI
    - subfolder: Optional subfolder (e.g., 'raw', 'results')
    Returns the stored file path.
    """
    project_dir = get_project_dir(project_id)
    if subfolder:
        project_dir = project_dir / subfolder
        project_dir.mkdir(parents=True, exist_ok=True)

    # Generate safe filename
    file_ext = Path(upload_file.filename).suffix
    unique_name = f"{uuid.uuid4().hex}{file_ext}"
    destination = project_dir / unique_name

    return save_upload_file(upload_file, destination)


def list_project_files(project_id: str, subfolder: Optional[str] = None) -> list[str]:
    """
    List all files stored in a given project directory (optionally a subfolder).
    Returns a list of absolute paths.
    """
    project_dir = get_project_dir(project_id)
    if subfolder:
        project_dir = project_dir / subfolder

    if not project_dir.exists():
        return []

    return [str(p.resolve()) for p in project_dir.iterdir() if p.is_file()]


def delete_project_files(project_id: str) -> bool:
    """
    Delete all files associated with a given project.
    Returns True if deletion succeeded, False otherwise.
    """
    project_dir = get_project_dir(project_id)
    if project_dir.exists():
        shutil.rmtree(project_dir)
        return True
    return False


def get_file_path(project_id: str, filename: str, subfolder: Optional[str] = None) -> Optional[str]:
    """
    Get the absolute path to a file inside a project.
    Returns None if not found.
    """
    project_dir = get_project_dir(project_id)
    if subfolder:
        project_dir = project_dir / subfolder

    file_path = project_dir / filename
    return str(file_path.resolve()) if file_path.exists() else None
