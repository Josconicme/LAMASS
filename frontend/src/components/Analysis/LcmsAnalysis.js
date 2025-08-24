import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Table, Card, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";

/**
 * LC-MS Analysis View (Web equivalent of MSDIAL LCMS panel)
 */
const LcmsAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [peaks, setPeaks] = useState([]);

  // Fetch LC-MS peak list from backend
  useEffect(() => {
    const fetchPeaks = async () => {
      setLoading(true);
      try {
        const data = await apiClient.get("/analysis/lcms/peaks");
        setPeaks(data || []);
      } catch (error) {
        console.error("Error fetching LC-MS peaks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPeaks();
  }, []);

  const handleRunAnalysis = async () => {
    setLoading(true);
    try {
      const result = await apiClient.post("/analysis/lcms/run");
      console.log("Analysis started:", result);
    } catch (error) {
      console.error("Error starting LC-MS analysis:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="p-3 lcms-analysis">
      {/* Toolbar Section */}
      <Row className="mb-3">
        <Col>
          <Button
            variant="primary"
            className="me-2"
            onClick={handleRunAnalysis}
            disabled={loading}
          >
            {loading ? (
              <Spinner animation="border" size="sm" />
            ) : (
              "Run LC-MS Analysis"
            )}
          </Button>
          <Button variant="secondary" className="me-2">
            Import Data
          </Button>
          <Button variant="outline-dark">Settings</Button>
        </Col>
      </Row>

      <Row>
        {/* Peak Table */}
        <Col md={7}>
          <Card className="mb-3">
            <Card.Header>
              <strong>Detected Peaks</strong>
            </Card.Header>
            <Card.Body className="p-0">
              <Table striped hover size="sm" responsive className="mb-0 data-grid">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>m/z</th>
                    <th>Retention Time (min)</th>
                    <th>Intensity</th>
                    <th>Annotation</th>
                  </tr>
                </thead>
                <tbody>
                  {peaks.length > 0 ? (
                    peaks.map((peak, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{peak.mz?.toFixed(4)}</td>
                        <td>{peak.rt?.toFixed(2)}</td>
                        <td>{peak.intensity}</td>
                        <td>{peak.annotation || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center text-muted">
                        {loading ? "Loading peaks..." : "No peaks available"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        {/* Spectrum/Chromatogram Viewer */}
        <Col md={5}>
          <Card className="mb-3">
            <Card.Header>
              <strong>Spectrum / Chromatogram</strong>
            </Card.Header>
            <Card.Body>
              <div
                className="spectrum-viewer bg-light border rounded"
                style={{ height: "400px", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <span className="text-muted">Spectrum viewer coming soon...</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LcmsAnalysis;
