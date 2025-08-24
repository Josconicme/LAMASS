# backend/app/api/search.py
from fastapi import APIRouter, Query, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from app.db.mongodb import get_database

router = APIRouter(prefix="/search", tags=["Search"])

# -------------------------------
# Pydantic models
# -------------------------------
class Compound(BaseModel):
    id: str
    name: str
    formula: Optional[str]
    exact_mass: Optional[float]
    retention_time: Optional[float]
    mz: Optional[float]
    library: Optional[str]


class SearchResponse(BaseModel):
    results: List[Compound]
    total: int


# -------------------------------
# Endpoints
# -------------------------------
@router.get("/compounds", response_model=SearchResponse)
async def search_compounds(
    query: Optional[str] = Query(None, description="Compound name, formula, or ID"),
    mz: Optional[float] = Query(None, description="Target mass/charge (m/z)"),
    tolerance: Optional[float] = Query(0.01, description="m/z tolerance (Da)"),
    rt_min: Optional[float] = Query(None, description="Retention time lower bound"),
    rt_max: Optional[float] = Query(None, description="Retention time upper bound"),
    limit: int = Query(50, ge=1, le=200, description="Max results to return"),
    skip: int = Query(0, ge=0, description="Results offset for pagination"),
):
    """
    Search compounds in the spectral library.
    Supports:
    - Text search by name, formula, or ID
    - m/z search with tolerance
    - Retention time range
    """

    db = await get_database()
    compounds = db["compounds"]

    # Build query
    filters = {}

    if query:
        filters["$or"] = [
            {"name": {"$regex": query, "$options": "i"}},
            {"formula": {"$regex": query, "$options": "i"}},
            {"id": {"$regex": query, "$options": "i"}},
        ]

    if mz is not None:
        filters["mz"] = {"$gte": mz - tolerance, "$lte": mz + tolerance}

    if rt_min is not None or rt_max is not None:
        filters["retention_time"] = {}
        if rt_min is not None:
            filters["retention_time"]["$gte"] = rt_min
        if rt_max is not None:
            filters["retention_time"]["$lte"] = rt_max

    cursor = compounds.find(filters).skip(skip).limit(limit)
    results = []
    async for doc in cursor:
        results.append(
            Compound(
                id=str(doc.get("_id", "")),
                name=doc.get("name"),
                formula=doc.get("formula"),
                exact_mass=doc.get("exact_mass"),
                retention_time=doc.get("retention_time"),
                mz=doc.get("mz"),
                library=doc.get("library"),
            )
        )

    total = await compounds.count_documents(filters)
    return SearchResponse(results=results, total=total)


@router.get("/libraries", response_model=List[str])
async def list_libraries():
    """
    Get distinct library names available in MongoDB.
    """
    db = await get_database()
    compounds = db["compounds"]

    libraries = await compounds.distinct("library")
    return libraries
