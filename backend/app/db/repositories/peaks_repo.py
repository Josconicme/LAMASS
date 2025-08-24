# backend/app/db/repositories/peaks_repo.py

from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from app.models.peak import PeakIn, PeakOut

class PeaksRepository:
    """
    Repository class for managing Peaks collection in MongoDB.
    """

    def __init__(self, db: AsyncIOMotorDatabase):
        self.collection = db["peaks"]

    # ------------------------------
    # Utility to convert Mongo -> Pydantic
    # ------------------------------
    def _doc_to_peak(self, doc) -> PeakOut:
        if not doc:
            return None
        return PeakOut(
            id=str(doc["_id"]),
            project_id=doc["project_id"],
            mz=doc["mz"],
            rt=doc["rt"],
            intensity=doc["intensity"],
            annotation=doc.get("annotation"),
        )

    # ------------------------------
    # CRUD Methods
    # ------------------------------

    async def create_peak(self, peak: PeakIn) -> PeakOut:
        """Insert new peak into MongoDB"""
        doc = peak.dict()
        result = await self.collection.insert_one(doc)
        doc["_id"] = result.inserted_id
        return self._doc_to_peak(doc)

    async def get_peak(self, peak_id: str) -> Optional[PeakOut]:
        """Retrieve peak by ID"""
        doc = await self.collection.find_one({"_id": ObjectId(peak_id)})
        return self._doc_to_peak(doc)

    async def get_peaks_by_project(self, project_id: str) -> List[PeakOut]:
        """Retrieve all peaks for a given project"""
        cursor = self.collection.find({"project_id": project_id})
        peaks = []
        async for doc in cursor:
            peaks.append(self._doc_to_peak(doc))
        return peaks

    async def update_peak(self, peak_id: str, update_data: dict) -> Optional[PeakOut]:
        """Update peak fields"""
        result = await self.collection.find_one_and_update(
            {"_id": ObjectId(peak_id)},
            {"$set": update_data},
            return_document=True,
        )
        return self._doc_to_peak(result)

    async def delete_peak(self, peak_id: str) -> bool:
        """Delete peak by ID"""
        result = await self.collection.delete_one({"_id": ObjectId(peak_id)})
        return result.deleted_count > 0

    async def delete_peaks_by_project(self, project_id: str) -> int:
        """Delete all peaks belonging to a project"""
        result = await self.collection.delete_many({"project_id": project_id})
        return result.deleted_count
