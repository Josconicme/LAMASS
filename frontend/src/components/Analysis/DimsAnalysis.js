import React, { useEffect, useState } from "react";
import { Row, Col, Button, Card, Table, Spinner, Form } from "react-bootstrap";
import apiClient from "../../api/client";

/**
 * DIMS Analysis Component
 * Mirrors the WPF DIMS MainView with:
 * - Toolbar
 * - Peak Table
 * - Spectrum Viewer (placeholder)
 * - Filter controls
 */
const DimsAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [peaks, setPeaks] = useState([]);
  const [selectedPeak, setSelectedPeak] = useState(null);
  const [filters, setFilters] = useState({ intensityMin: 0 });

  /** Fetch peaks from FastAPI backend */
  const fetchPeaks = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get("/analysis/dims/peaks");
      setPeaks(data);
    } catch (err) {
      console.error("Failed to load DIMS peaks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeaks();
  }, []);

  return (
    <div className="dims-analysis">
      {/* Toolbar */}
      <Card className="mb-3">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <div>
            <Button
              variant="primary"
              className="me-2"
              onClick={fetchPeaks}
              disabled={loading}
            >
              {loading ? <Spinner animation="border" size="sm" /> : "Load Peaks"}
            </Button>
            <Button
              variant="success"
              className="me-2"
              disabled={!selectedPeak}
              onClick={() => alert("Export peak: " + selectedPeak?.id)}
            >
              Export
            </Button>
          </div>
          <div>
            <Form inline="true">
              <Form.Group>
                <Form.Label className="me-2">Intensity ≥</Form.Label>
                <Form.Control
                  type="number"
                  size="sm"
                  value={filters.intensityMin}
                  onChange={(e) =>
                    setFilters({ ...filters, intensityMin: Number(e.target.value) })
                  }
                />
              </Form.Group>
            </Form>
          </div>
        </Card.Body>
      </Card>

      <Row>
        {/* Peak Table */}
        <Col md={6}>
          <Card>
            <Card.Header>DIMS Peaks</Card.Header>
            <Card.Body style={{ maxHeight: "400px", overflowY: "auto" }}>
              {loading ? (
                <div className="text-center p-3">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>m/z</th>
                      <th>RT (min)</th>
                      <th>Intensity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peaks
                      .filter((p) => p.intensity >= filters.intensityMin)
                      .map((peak, index) => (
                        <tr
                          key={peak.id}
                          onClick={() => setSelectedPeak(peak)}
                          className={
                            selectedPeak?.id === peak.id ? "table-primary" : ""
                          }
                          style={{ cursor: "pointer" }}
                        >
                          <td>{index + 1}</td>
                          <td>{peak.mz.toFixed(4)}</td>
                          <td>{peak.rt.toFixed(2)}</td>
                          <td>{peak.intensity.toExponential(2)}</td>
                        </tr>
                      ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Spectrum Viewer */}
        <Col md={6}>
          <Card>
            <Card.Header>Spectrum Viewer</Card.Header>
            <Card.Body style={{ minHeight: "400px" }}>
              {selectedPeak ? (
                <div>
                  <h6>
                    Peak m/z {selectedPeak.mz.toFixed(4)} | RT {selectedPeak.rt.toFixed(2)} min
                  </h6>
                  {/* Later replace with Plotly.js/MS spectrum plot */}
                  <div className="bg-light text-center p-5">
                    Spectrum plot placeholder
                  </div>
                </div>
              ) : (
                <p className="text-muted">Select a peak to view spectrum</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DimsAnalysis;
