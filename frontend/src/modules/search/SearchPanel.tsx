// frontend/src/modules/search/SearchPanel.tsx

import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Table, Spinner, Alert } from "react-bootstrap";
import apiClient from "../../api/client";

interface SearchResult {
  id: string;
  name: string;
  formula: string;
  mz: number;
  rt: number;
  score: number;
}

const SearchPanel: React.FC = () => {
  const [query, setQuery] = useState<string>("");
  const [searchType, setSearchType] = useState<string>("compound");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.post<SearchResult[]>("/search", {
        query,
        type: searchType,
      });
      setResults(data);
    } catch (err: any) {
      console.error(err);
      setError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-3">
      <Card.Header>
        <h5 className="mb-0">Library Search</h5>
      </Card.Header>
      <Card.Body>
        <Form>
          <Row className="align-items-end">
            <Col md={6}>
              <Form.Group controlId="query">
                <Form.Label>Search Query</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter compound name, m/z, or formula"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </Form.Group>
            </Col>

            <Col md={3}>
              <Form.Group controlId="searchType">
                <Form.Label>Search Type</Form.Label>
                <Form.Select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                >
                  <option value="compound">Compound</option>
                  <option value="spectrum">Spectrum</option>
                  <option value="formula">Formula</option>
                  <option value="rt">Retention Time</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={3}>
              <Button
                variant="primary"
                className="w-100"
                onClick={handleSearch}
                disabled={loading}
              >
                {loading ? <Spinner animation="border" size="sm" /> : "Search"}
              </Button>
            </Col>
          </Row>
        </Form>

        {error && <Alert variant="danger" className="mt-3">{error}</Alert>}

        {results.length > 0 && (
          <Table striped bordered hover size="sm" responsive className="mt-4">
            <thead>
              <tr>
                <th>Name</th>
                <th>Formula</th>
                <th>m/z</th>
                <th>RT (min)</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.formula}</td>
                  <td>{r.mz.toFixed(4)}</td>
                  <td>{r.rt.toFixed(2)}</td>
                  <td>{r.score.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        {!loading && results.length === 0 && (
          <p className="text-muted mt-3">No results yet. Try searching!</p>
        )}
      </Card.Body>
    </Card>
  );
};

export default SearchPanel;
