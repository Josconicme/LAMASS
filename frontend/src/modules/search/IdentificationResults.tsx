// frontend/src/modules/search/IdentificationResults.tsx
import React, { useEffect, useState } from "react";
import { Table, Button, Spinner, Alert } from "react-bootstrap";
import apiClient from "../../api/client";

// TypeScript interface for identification results
interface IdentificationResult {
  id: string;
  compound: string;
  formula: string;
  adduct: string;
  mz: number;
  rt: number;
  score: number;
  database: string;
  spectrumMatch: boolean;
}

const IdentificationResults: React.FC = () => {
  const [results, setResults] = useState<IdentificationResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch results from backend
  const fetchResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get<IdentificationResult[]>("/search/results");
      setResults(data);
    } catch (err: any) {
      setError("Failed to fetch identification results.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  return (
    <div className="identification-results">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Identification Results</h5>
        <Button variant="outline-primary" onClick={fetchResults}>
          Refresh
        </Button>
      </div>

      {loading && (
        <div className="text-center my-3">
          <Spinner animation="border" role="status" />
          <p className="mt-2">Loading identification results...</p>
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && results.length === 0 && (
        <Alert variant="secondary">No identification results found.</Alert>
      )}

      {!loading && !error && results.length > 0 && (
        <div className="table-responsive">
          <Table bordered hover size="sm" className="data-grid">
            <thead className="table-light">
              <tr>
                <th>Compound</th>
                <th>Formula</th>
                <th>Adduct</th>
                <th>m/z</th>
                <th>RT (min)</th>
                <th>Score</th>
                <th>Database</th>
                <th>Spectrum Match</th>
              </tr>
            </thead>
            <tbody>
              {results.map((res) => (
                <tr key={res.id}>
                  <td>{res.compound}</td>
                  <td>{res.formula}</td>
                  <td>{res.adduct}</td>
                  <td>{res.mz.toFixed(4)}</td>
                  <td>{res.rt.toFixed(2)}</td>
                  <td>{res.score.toFixed(2)}</td>
                  <td>{res.database}</td>
                  <td>{res.spectrumMatch ? "✅" : "❌"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default IdentificationResults;
