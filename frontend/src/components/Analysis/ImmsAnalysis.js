import React, { useEffect, useState } from "react";
import { Row, Col, Card, Table, Button, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";

/**
 * IM-MS (Ion Mobility MS) Analysis Component
 * Mirrors the IMMS tab in MSDIAL desktop.
 */
const ImmsAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  // Fetch IMMS results from backend
  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await apiClient.get("/analysis/imms/results");
        setResults(data || []);
      } catch (err) {
        console.error("Failed to fetch IMMS results", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  return (
    <div className="imms-analysis">
      <Row>
        {/* Left Panel: Results Table */}
        <Col md={7}>
          <Card className="mb-3 shadow-sm">
            <Card.Header>
              <h5 className="mb-0">IM-MS Results</h5>
            </Card.Header>
            <Card.Body style={{ maxHeight: "70vh", overflowY: "auto" }}>
              {loading ? (
                <div className="text-center p-5">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table striped bordered hover size="sm" className="data-grid">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>m/z</th>
                      <th>RT (min)</th>
                      <th>CCS (Å²)</th>
                      <th>Intensity</th>
                      <th>Annotation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">
                          No results found
                        </td>
                      </tr>
                    ) : (
                      results.map((row, idx) => (
                        <tr
                          key={row.id || idx}
                          className={
                            selectedRow?.id === row.id ? "table-primary" : ""
                          }
                          onClick={() => setSelectedRow(row)}
                          style={{ cursor: "pointer" }}
                        >
                          <td>{idx + 1}</td>
                          <td>{row.mz.toFixed(4)}</td>
                          <td>{row.rt.toFixed(2)}</td>
                          <td>{row.ccs?.toFixed(2)}</td>
                          <td>{row.intensity}</td>
                          <td>{row.annotation || "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Panel: Spectrum/Plots */}
        <Col md={5}>
          <Card className="mb-3 shadow-sm">
            <Card.Header>
              <h5 className="mb-0">Spectrum Viewer</h5>
            </Card.Header>
            <Card.Body className="text-center" style={{ minHeight: "300px" }}>
              {selectedRow ? (
                <div>
                  <p className="fw-bold">
                    m/z {selectedRow.mz.toFixed(4)} | RT {selectedRow.rt.toFixed(2)} min
                  </p>
                  {/* TODO: Replace with Plotly.js Spectrum */}
                  <div className="spectrum-placeholder p-3 border bg-light">
                    Spectrum plot for selected peak
                  </div>
                </div>
              ) : (
                <p className="text-muted">Select a row to view spectrum</p>
              )}
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header>
              <h5 className="mb-0">Actions</h5>
            </Card.Header>
            <Card.Body>
              <Button
                variant="primary"
                className="me-2"
                disabled={!selectedRow}
              >
                Export Selected
              </Button>
              <Button variant="outline-secondary">Run IM-MS Processing</Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ImmsAnalysis;
