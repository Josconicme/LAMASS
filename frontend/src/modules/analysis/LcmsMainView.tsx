// frontend/src/modules/analysis/LcmsMainView.tsx
import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Card, Table, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";
import Spectrum from "../viewer/Spectrum";
import Chromatogram from "../viewer/Chromatogram";

interface Peak {
  id: string;
  rt: number;       // retention time
  mz: number;       // mass-to-charge
  intensity: number;
  annotation?: string;
}

const LcmsMainView: React.FC = () => {
  const [peaks, setPeaks] = useState<Peak[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPeak, setSelectedPeak] = useState<Peak | null>(null);

  /** Fetch LC-MS peaks from backend */
  const fetchPeaks = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Peak[]>("/analysis/lcms/peaks");
      setPeaks(data);
    } catch (err) {
      console.error("Failed to fetch LC-MS peaks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPeaks();
  }, []);

  return (
    <Container fluid className="lcms-main-view">
      {/* Toolbar */}
      <Row className="mb-3">
        <Col>
          <div className="d-flex gap-2">
            <Button variant="primary" onClick={fetchPeaks}>
              🔄 Refresh Peaks
            </Button>
            <Button variant="success">▶ Run Analysis</Button>
            <Button variant="outline-secondary">📤 Export Results</Button>
          </div>
        </Col>
      </Row>

      <Row>
        {/* Peak Table */}
        <Col md={6}>
          <Card className="h-100 shadow-sm">
            <Card.Header>
              <h6 className="mb-0">LC-MS Feature Table</h6>
            </Card.Header>
            <Card.Body className="p-0">
              {loading ? (
                <div className="d-flex justify-content-center align-items-center p-5">
                  <Spinner animation="border" variant="primary" />
                </div>
              ) : (
                <Table striped bordered hover size="sm" className="mb-0 data-grid">
                  <thead>
                    <tr>
                      <th>RT (min)</th>
                      <th>m/z</th>
                      <th>Intensity</th>
                      <th>Annotation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peaks.map((peak) => (
                      <tr
                        key={peak.id}
                        onClick={() => setSelectedPeak(peak)}
                        className={selectedPeak?.id === peak.id ? "table-primary" : ""}
                        style={{ cursor: "pointer" }}
                      >
                        <td>{peak.rt.toFixed(2)}</td>
                        <td>{peak.mz.toFixed(4)}</td>
                        <td>{peak.intensity.toExponential(2)}</td>
                        <td>{peak.annotation || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Spectrum & Chromatogram Viewers */}
        <Col md={6}>
          <Row className="h-50 mb-2">
            <Col>
              <Card className="h-100 shadow-sm">
                <Card.Header>
                  <h6 className="mb-0">Spectrum Viewer</h6>
                </Card.Header>
                <Card.Body>
                  {selectedPeak ? (
                    <Spectrum peakId={selectedPeak.id} />
                  ) : (
                    <p className="text-muted">Select a peak to view spectrum</p>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
          <Row className="h-50">
            <Col>
              <Card className="h-100 shadow-sm">
                <Card.Header>
                  <h6 className="mb-0">Chromatogram Viewer</h6>
                </Card.Header>
                <Card.Body>
                  {selectedPeak ? (
                    <Chromatogram peakId={selectedPeak.id} />
                  ) : (
                    <p className="text-muted">Select a peak to view chromatogram</p>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default LcmsMainView;
