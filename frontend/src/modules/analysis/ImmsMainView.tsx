// frontend/src/modules/analysis/ImmsMainView.tsx
import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Table, Button, Form } from "react-bootstrap";
import Plot from "react-plotly.js";
import apiClient from "../../api/client";

interface Peak {
  id: string;
  mz: number;
  rt: number;
  drift: number;
  intensity: number;
}

const ImmsMainView: React.FC = () => {
  const [peaks, setPeaks] = useState<Peak[]>([]);
  const [selectedPeak, setSelectedPeak] = useState<Peak | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch peaks from FastAPI
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await apiClient.get<Peak[]>("/analysis/imms/peaks");
        setPeaks(data);
      } catch (err) {
        console.error("Error fetching IMMS peaks", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch spectrum for selected peak
  const [spectrum, setSpectrum] = useState<{ mz: number[]; intensity: number[] }>({
    mz: [],
    intensity: [],
  });

  const fetchSpectrum = async (peakId: string) => {
    try {
      const data = await apiClient.get<{ mz: number[]; intensity: number[] }>(
        `/analysis/imms/spectrum/${peakId}`
      );
      setSpectrum(data);
    } catch (err) {
      console.error("Error fetching spectrum", err);
    }
  };

  const handleSelectPeak = (peak: Peak) => {
    setSelectedPeak(peak);
    fetchSpectrum(peak.id);
  };

  return (
    <Container fluid className="p-3">
      <Row>
        {/* Left panel: Peak Table */}
        <Col md={5}>
          <Card className="mb-3">
            <Card.Header>
              <h5 className="mb-0">IMMS Peak Table</h5>
            </Card.Header>
            <Card.Body style={{ maxHeight: "60vh", overflowY: "auto" }}>
              {loading ? (
                <div>Loading peaks...</div>
              ) : (
                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>m/z</th>
                      <th>RT (min)</th>
                      <th>Drift (ms)</th>
                      <th>Intensity</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peaks.map((peak, idx) => (
                      <tr
                        key={peak.id}
                        className={selectedPeak?.id === peak.id ? "table-primary" : ""}
                      >
                        <td>{idx + 1}</td>
                        <td>{peak.mz.toFixed(4)}</td>
                        <td>{peak.rt.toFixed(2)}</td>
                        <td>{peak.drift.toFixed(2)}</td>
                        <td>{peak.intensity.toExponential(2)}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => handleSelectPeak(peak)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right panel: Spectrum Viewer */}
        <Col md={7}>
          <Card className="mb-3">
            <Card.Header>
              <h5 className="mb-0">MS/MS Spectrum</h5>
            </Card.Header>
            <Card.Body style={{ height: "60vh" }}>
              {selectedPeak ? (
                <Plot
                  data={[
                    {
                      x: spectrum.mz,
                      y: spectrum.intensity,
                      type: "bar",
                      marker: { color: "rgb(0,123,255)" },
                    },
                  ]}
                  layout={{
                    title: {
                      text: `Spectrum of Peak ${selectedPeak.id} (m/z ${selectedPeak.mz.toFixed(4)})`,
                      font: { size: 16 }
                    },
                    xaxis: {
                      title: { text: "m/z" }
                    },
                    yaxis: {
                      title: { text: "Intensity" }
                    },
                    margin: { t: 50, l: 50, r: 20, b: 50 },
                  }}
                  style={{ width: "100%", height: "100%" }}
                />
              ) : (
                <div>Select a peak to view spectrum</div>
              )}
            </Card.Body>
          </Card>

          {/* Controls */}
          <Card>
            <Card.Header>
              <h6 className="mb-0">Analysis Controls</h6>
            </Card.Header>
            <Card.Body>
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group controlId="filterMz">
                      <Form.Label>m/z Filter</Form.Label>
                      <Form.Control type="number" placeholder="e.g. 500" />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="filterDrift">
                      <Form.Label>Drift Time Filter</Form.Label>
                      <Form.Control type="number" placeholder="e.g. 30" />
                    </Form.Group>
                  </Col>
                </Row>
                <Button className="mt-3" variant="primary">
                  Apply Filters
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ImmsMainView;
