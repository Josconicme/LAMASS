# backend/app/services/spectrum_service.py
from typing import List, Optional, Dict
from ..db.mongodb import get_database
from ..models.peak import Spectrum, SpectrumPoint
import numpy as np
import csv
import io


class SpectrumService:
    """
    Service for handling spectrum-related operations:
    - Fetch raw or processed spectra
    - Normalize spectra
    - Export spectrum data
    """

    def __init__(self):
        self.db = get_database()
        self.spectra_collection = self.db["spectra"]

    async def get_spectrum(self, spectrum_id: str) -> Optional[Spectrum]:
        """
        Fetch a spectrum by ID from MongoDB.
        """
        doc = await self.spectra_collection.find_one({"_id": spectrum_id})
        if not doc:
            return None

        return Spectrum(
            id=str(doc["_id"]),
            precursor_mz=doc.get("precursor_mz"),
            collision_energy=doc.get("collision_energy"),
            points=[SpectrumPoint(**p) for p in doc.get("points", [])],
        )

    async def get_spectra_for_peak(self, peak_id: str) -> List[Spectrum]:
        """
        Fetch all spectra linked to a specific peak.
        """
        cursor = self.spectra_collection.find({"peak_id": peak_id})
        spectra = []
        async for doc in cursor:
            spectra.append(
                Spectrum(
                    id=str(doc["_id"]),
                    precursor_mz=doc.get("precursor_mz"),
                    collision_energy=doc.get("collision_energy"),
                    points=[SpectrumPoint(**p) for p in doc.get("points", [])],
                )
            )
        return spectra

    def normalize_spectrum(self, spectrum: Spectrum, mode: str = "relative") -> Spectrum:
        """
        Normalize a spectrum:
        - relative: scale intensities to max=100
        - tic: normalize intensities by total ion current
        - none: keep raw intensities
        """
        if not spectrum.points:
            return spectrum

        intensities = np.array([p.intensity for p in spectrum.points], dtype=float)

        if mode == "relative":
            max_int = np.max(intensities)
            if max_int > 0:
                intensities = (intensities / max_int) * 100.0
        elif mode == "tic":
            tic = np.sum(intensities)
            if tic > 0:
                intensities = (intensities / tic) * 100.0
        # else "none" = keep raw

        normalized_points = [
            SpectrumPoint(mz=p.mz, intensity=float(i))
            for p, i in zip(spectrum.points, intensities)
        ]
        return Spectrum(
            id=spectrum.id,
            precursor_mz=spectrum.precursor_mz,
            collision_energy=spectrum.collision_energy,
            points=normalized_points,
        )

    def export_spectrum_csv(self, spectrum: Spectrum) -> str:
        """
        Export spectrum as CSV string (m/z, intensity).
        """
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["m/z", "intensity"])
        for p in spectrum.points:
            writer.writerow([p.mz, p.intensity])
        return output.getvalue()

    def export_spectrum_json(self, spectrum: Spectrum) -> Dict:
        """
        Export spectrum as JSON structure.
        """
        return {
            "id": spectrum.id,
            "precursor_mz": spectrum.precursor_mz,
            "collision_energy": spectrum.collision_energy,
            "points": [p.dict() for p in spectrum.points],
        }
