# backend/app/services/peak_service.py
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

from app.db.mongodb import get_database
from app.models.peak import Peak, PeakCreate, PeakUpdate


class PeakService:
    """
    Service layer for handling Peak operations.
    Responsible for managing peak data from detection to storage.
    """

    def __init__(self, db=None):
        self.db = db or get_database()
        self.collection = self.db["peaks"]

    def _serialize(self, doc) -> dict:
        """Convert MongoDB document into JSON-serializable dict"""
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    async def create_peak(self, peak: PeakCreate) -> Peak:
        """
        Insert a new peak record into MongoDB.
        """
        doc = peak.dict()
        doc["created_at"] = datetime.utcnow()
        result = await self.collection.insert_one(doc)
        new_peak = await self.collection.find_one({"_id": result.inserted_id})
        return Peak(**self._serialize(new_peak))

    async def get_peak(self, peak_id: str) -> Optional[Peak]:
        """
        Retrieve a single peak by ID.
        """
        peak = await self.collection.find_one({"_id": ObjectId(peak_id)})
        return Peak(**self._serialize(peak)) if peak else None

    async def list_peaks(self, project_id: str, limit: int = 50) -> List[Peak]:
        """
        List peaks for a given project, limited.
        """
        cursor = self.collection.find({"project_id": project_id}).limit(limit)
        peaks = [self._serialize(doc) async for doc in cursor]
        return [Peak(**p) for p in peaks]

    async def update_peak(self, peak_id: str, peak_update: PeakUpdate) -> Optional[Peak]:
        """
        Update peak information.
        """
        update_data = {k: v for k, v in peak_update.dict().items() if v is not None}
        result = await self.collection.update_one(
            {"_id": ObjectId(peak_id)}, {"$set": update_data}
        )
        if result.modified_count:
            updated = await self.collection.find_one({"_id": ObjectId(peak_id)})
            return Peak(**self._serialize(updated))
        return None

    async def delete_peak(self, peak_id: str) -> bool:
        """
        Delete a peak by ID.
        """
        result = await self.collection.delete_one({"_id": ObjectId(peak_id)})
        return result.deleted_count == 1

    async def detect_peaks(self, project_id: str, raw_data_path: str) -> List[Peak]:
        """
        Perform peak detection on raw data (placeholder implementation).
        In actual MSDIAL, this would involve spectral deconvolution algorithms.
        """
        # Placeholder: simulate detection of peaks
        fake_peaks = [
            {
                "project_id": project_id,
                "mz": 123.45,
                "rt": 5.67,
                "intensity": 1000.0,
                "created_at": datetime.utcnow(),
            },
            {
                "project_id": project_id,
                "mz": 678.90,
                "rt": 10.12,
                "intensity": 2500.0,
                "created_at": datetime.utcnow(),
            },
        ]

        result = await self.collection.insert_many(fake_peaks)
        cursor = self.collection.find({"_id": {"$in": result.inserted_ids}})
        peaks = [self._serialize(doc) async for doc in cursor]
        return [Peak(**p) for p in peaks]


# Standalone function that wraps the PeakService class method
async def run_peak_detection(project_id: str, raw_data_path: str, **kwargs) -> List[Peak]:
    """
    Standalone function for running peak detection.
    This function creates a PeakService instance and calls its detect_peaks method.
    
    Args:
        project_id: The project ID to associate peaks with
        raw_data_path: Path to the raw data file
        **kwargs: Additional parameters for peak detection
    
    Returns:
        List of detected peaks
    """
    service = PeakService()
    return await service.detect_peaks(project_id, raw_data_path)