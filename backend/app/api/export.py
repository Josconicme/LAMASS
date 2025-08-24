# backend/app/api/export.py
from fastapi import APIRouter, Query
from fastapi.responses import FileResponse, JSONResponse
from typing import Optional
import os
import csv
import json
import tempfile
import datetime
import pandas as pd

router = APIRouter(prefix="/export", tags=["Export"])


@router.get("/peaks/csv")
async def export_peaks_csv(
    project_id: str = Query(..., description="Project ID"),
    analysis_id: Optional[str] = Query(None, description="Specific analysis ID")
):
    """
    Export peak table as CSV
    """
    # ✅ In the future, fetch peaks from MongoDB
    fake_data = [
        {"mz": 100.1, "rt": 1.23, "intensity": 12345},
        {"mz": 150.2, "rt": 2.11, "intensity": 54321},
    ]

    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".csv")
    fieldnames = ["mz", "rt", "intensity"]

    with open(temp_file.name, "w", newline="") as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        for row in fake_data:
            writer.writerow(row)

    filename = f"peaks_{project_id}_{datetime.datetime.now().strftime('%Y%m%d')}.csv"
    return FileResponse(temp_file.name, filename=filename, media_type="text/csv")


@router.get("/peaks/json")
async def export_peaks_json(
    project_id: str = Query(..., description="Project ID"),
    analysis_id: Optional[str] = Query(None, description="Specific analysis ID")
):
    """
    Export peak table as JSON
    """
    fake_data = [
        {"mz": 100.1, "rt": 1.23, "intensity": 12345},
        {"mz": 150.2, "rt": 2.11, "intensity": 54321},
    ]
    return JSONResponse(content=fake_data)


@router.get("/alignment/excel")
async def export_alignment_excel(
    project_id: str = Query(..., description="Project ID")
):
    """
    Export alignment results as Excel (.xlsx)
    """
    # ✅ Replace with real DB query
    fake_alignment = [
        {"sample": "SampleA", "feature_id": 1, "area": 5000},
        {"sample": "SampleB", "feature_id": 1, "area": 7000},
    ]

    df = pd.DataFrame(fake_alignment)
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".xlsx")
    df.to_excel(temp_file.name, index=False)

    filename = f"alignment_{project_id}_{datetime.datetime.now().strftime('%Y%m%d')}.xlsx"
    return FileResponse(temp_file.name, filename=filename, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")


@router.get("/report/pdf")
async def export_report_pdf(
    project_id: str = Query(..., description="Project ID")
):
    """
    Export project report as PDF
    """
    # ⚠️ TODO: Use ReportLab or WeasyPrint for real PDF generation
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    with open(temp_file.name, "wb") as f:
        f.write(b"%PDF-1.4\n% Fake PDF content for demo\n")

    filename = f"report_{project_id}_{datetime.datetime.now().strftime('%Y%m%d')}.pdf"
    return FileResponse(temp_file.name, filename=filename, media_type="application/pdf")
