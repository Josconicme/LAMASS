# backend/app/services/search_service.py
from typing import List, Dict, Any
import numpy as np
from ..db.mongodb import get_database


class SearchService:
    def __init__(self):
        self.db = get_database()
        self.library = self.db["spectral_library"]

    def add_library_entry(self, entry: Dict[str, Any]) -> str:
        """
        Add a new spectrum entry into the library.
        Entry format:
        {
            "compound_name": str,
            "mz": [float, float, ...],
            "intensity": [float, float, ...],
            "metadata": { ... }
        }
        """
        result = self.library.insert_one(entry)
        return str(result.inserted_id)

    def list_library(self) -> List[Dict[str, Any]]:
        """Return all entries in the spectral library"""
        return list(self.library.find({}, {"_id": 0}))

    def search_spectrum(
        self, query_mz: List[float], query_intensity: List[float], top_n: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Search for best-matching spectra using cosine similarity.
        """
        query_vector = self._normalize_spectrum(query_mz, query_intensity)
        results = []

        for lib_entry in self.library.find():
            lib_vector = self._normalize_spectrum(lib_entry["mz"], lib_entry["intensity"])
            score = self._cosine_similarity(query_vector, lib_vector)
            results.append(
                {
                    "compound_name": lib_entry.get("compound_name", "Unknown"),
                    "metadata": lib_entry.get("metadata", {}),
                    "score": float(score),
                }
            )

        # Sort by score (descending) and return top_n
        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_n]

    # -----------------------------
    # Internal helper methods
    # -----------------------------

    def _normalize_spectrum(self, mz: List[float], intensity: List[float]) -> np.ndarray:
        """
        Normalize spectrum into a fixed-length vector (binning).
        """
        # For demo, bin into 1000 m/z points up to 1000
        bins = np.zeros(1000)
        for m, inten in zip(mz, intensity):
            if 0 <= m < 1000:
                idx = int(m)
                bins[idx] = max(bins[idx], inten)
        if np.linalg.norm(bins) > 0:
            bins = bins / np.linalg.norm(bins)
        return bins

    def _cosine_similarity(self, vec1: np.ndarray, vec2: np.ndarray) -> float:
        """
        Cosine similarity between two spectra.
        """
        dot = np.dot(vec1, vec2)
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        if norm1 == 0 or norm2 == 0:
            return 0.0
        return dot / (norm1 * norm2)
