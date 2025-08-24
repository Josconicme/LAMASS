import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Table, Button, Tabs, Tab, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";
import SpectrumViewer from "../Viewer/Spectrum";
import ChromatogramViewer from "../Viewer/Chromatogram";

/**
 * LC-IM-MS Analysis Component
 * - Displays uploaded project data
 * - Shows peaks table
 * - Provides Spectrum & Chromatogram viewers
 */
const LcimmsAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [peaks, setPeaks] = useState([]);
  const [selectedPeak, setSelectedPeak] = useState(null);

  // Fetch peaks from backend
  const loadPeaks = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get("/analysis/lcimms/peaks");
      setPeaks(data);
    } catch (error) {
      console.error("Failed to load peaks", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPeaks();
  }, []);

  return (
    <Container fluid className="p-3">
      <Row>
        <Col md={8}>
          <Card className="mb-3 shadow-sm">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Detected Peaks</h5>
              <Button size="sm" variant="outline-primary" onClick={loadPeaks}>
                Refresh
              </Button>
            </Card.Header>
            <Card.Body style={{ maxHeight: "400px", overflowY: "auto" }}>
              {loading ? (
                <div className="text-center">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>m/z</th>
                      <th>RT (min)</th>
                      <th>Mobility</th>
                      <th>Intensity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peaks.map((peak) => (
                      <tr
                        key={peak.id}
                        onClick={() => setSelectedPeak(peak)}
                        style={{
                          cursor: "pointer",
                          backgroundColor:
                            selectedPeak?.id === peak.id ? "#e9f5ff" : "transparent",
                        }}
                      >
                        <td>{peak.id}</td>
                        <td>{peak.mz.toFixed(4)}</td>
                        <td>{peak.rt.toFixed(2)}</td>
                        <td>{peak.mobility.toFixed(3)}</td>
                        <td>{peak.intensity.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Panel: Viewers */}
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header>
              <h5 className="mb-0">Peak Details</h5>
            </Card.Header>
            <Card.Body>
              {selectedPeak ? (
                <Tabs defaultActiveKey="spectrum">
                  <Tab eventKey="spectrum" title="Spectrum">
                    <SpectrumViewer peakId={selectedPeak.id} />
                  </Tab>
                  <Tab eventKey="chromatogram" title="Chromatogram">
                    <ChromatogramViewer peakId={selectedPeak.id} />
                  </Tab>
                </Tabs>
              ) : (
                <p className="text-muted">Select a peak to view details</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LcimmsAnalysis;
