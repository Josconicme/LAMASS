// frontend/src/modules/analysis/GcmsAnalysis.js
import React, { useState, useEffect } from "react";
import { Row, Col, Button, Card, Table, Spinner, Form } from "react-bootstrap";
import apiClient from "../../api/client";

const GcmsAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [params, setParams] = useState({
    minPeakHeight: 1000,
    smoothingWindow: 5,
    deconvolution: true,
  });

  // Load initial example results
  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const data = await apiClient.get("/analysis/gcms/results");
      setResults(data);
    } catch (err) {
      console.error("Error fetching GC-MS results:", err);
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async () => {
    try {
      setLoading(true);
      await apiClient.post("/analysis/gcms/run", params);
      fetchResults();
    } catch (err) {
      console.error("GC-MS analysis failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gcms-analysis">
      <Row>
        {/* Left panel: Parameters */}
        <Col md={3}>
          <Card className="mb-3">
            <Card.Header>
              <strong>GC-MS Parameters</strong>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Minimum Peak Height</Form.Label>
                <Form.Control
                  type="number"
                  value={params.minPeakHeight}
                  onChange={(e) =>
                    setParams({ ...params, minPeakHeight: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Smoothing Window</Form.Label>
                <Form.Control
                  type="number"
                  value={params.smoothingWindow}
                  onChange={(e) =>
                    setParams({ ...params, smoothingWindow: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Check
                type="checkbox"
                label="Enable Deconvolution"
                checked={params.deconvolution}
                onChange={(e) =>
                  setParams({ ...params, deconvolution: e.target.checked })
                }
              />

              <div className="d-grid mt-3">
                <Button
                  variant="primary"
                  disabled={loading}
                  onClick={runAnalysis}
                >
                  {loading ? <Spinner size="sm" animation="border" /> : "Run Analysis"}
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Right panel: Results */}
        <Col md={9}>
          <Card>
            <Card.Header>
              <strong>GC-MS Analysis Results</strong>
            </Card.Header>
            <Card.Body style={{ maxHeight: "70vh", overflowY: "auto" }}>
              {loading ? (
                <div className="text-center">
                  <Spinner animation="border" />
                </div>
              ) : results.length === 0 ? (
                <p>No results available. Please run an analysis.</p>
              ) : (
                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Compound</th>
                      <th>RT (min)</th>
                      <th>m/z</th>
                      <th>Intensity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((row, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{row.compound}</td>
                        <td>{row.rt}</td>
                        <td>{row.mz}</td>
                        <td>{row.intensity}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default GcmsAnalysis;
