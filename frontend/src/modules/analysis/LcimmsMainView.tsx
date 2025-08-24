import React, { useEffect, useState } from "react";
import { Row, Col, Card, Table, Spinner, Button } from "react-bootstrap";
import apiClient from "../../api/client";
import Spectrum from "../viewer/Spectrum";
import Chromatogram from "../viewer/Chromatogram";

// Types for LC-IM-MS data
interface Peak {
  id: string;
  rt: number;    // retention time
  drift: number; // drift time
  mz: number;    // mass/charge
  intensity: number;
}

interface SpectrumData {
  mz: number[];
  intensity: number[];
}

interface ChromatogramData {
  time: number[];
  intensity: number[];
}

const LcimmsMainView: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [peaks, setPeaks] = useState<Peak[]>([]);
  const [spectrum, setSpectrum] = useState<SpectrumData | null>(null);
  const [chromatogram, setChromatogram] = useState<ChromatogramData | null>(null);

  // Fetch peaks from backend
  const fetchPeaks = async () => {
    try {
      setLoading(true);
      const data = await apiClient.get<Peak[]>("/analysis/lcimms/peaks");
      setPeaks(data);
    } catch (error) {
      console.error("Failed to load peaks", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch spectrum for a selected peak
  const fetchSpectrum = async (peakId: string) => {
    try {
      const data = await apiClient.get<SpectrumData>(`/analysis/lcimms/peaks/${peakId}/spectrum`);
      setSpectrum(data);
    } catch (error) {
      console.error("Failed to load spectrum", error);
    }
  };

  // Fetch chromatogram for a selected peak
  const fetchChromatogram = async (peakId: string) => {
    try {
      const data = await apiClient.get<ChromatogramData>(`/analysis/lcimms/peaks/${peakId}/chromatogram`);
      setChromatogram(data);
    } catch (error) {
      console.error("Failed to load chromatogram", error);
    }
  };

  useEffect(() => {
    fetchPeaks();
  }, []);

  return (
    <div className="lcimms-main-view p-3">
      <Row>
        {/* Left Panel - Parameters */}
        <Col md={3}>
          <Card className="mb-3 shadow-sm">
            <Card.Header>Parameters</Card.Header>
            <Card.Body>
              <p><strong>Mode:</strong> LC-IM-MS</p>
              <p><strong>Resolution:</strong> 50k</p>
              <p><strong>Polarity:</strong> Positive</p>
              <Button size="sm" variant="primary" onClick={fetchPeaks}>
                Refresh Data
              </Button>
            </Card.Body>
          </Card>
        </Col>

        {/* Center Panel - Spectrum & Chromatogram */}
        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Header>Spectrum Viewer</Card.Header>
            <Card.Body>
              {spectrum ? (
                <Spectrum data={spectrum} />
              ) : (
                <p className="text-muted">Select a peak to view spectrum</p>
              )}
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header>Chromatogram Viewer</Card.Header>
            <Card.Body>
              {chromatogram ? (
                <Chromatogram data={chromatogram} />
              ) : (
                <p className="text-muted">Select a peak to view chromatogram</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Panel - Peak Table */}
        <Col md={3}>
          <Card className="shadow-sm">
            <Card.Header>Detected Peaks</Card.Header>
            <Card.Body className="p-0">
              {loading ? (
                <div className="d-flex justify-content-center align-items-center p-3">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table striped hover size="sm" className="mb-0">
                  <thead>
                    <tr>
                      <th>RT</th>
                      <th>Drift</th>
                      <th>m/z</th>
                      <th>Intensity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peaks.map((peak) => (
                      <tr
                        key={peak.id}
                        onClick={() => {
                          fetchSpectrum(peak.id);
                          fetchChromatogram(peak.id);
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        <td>{peak.rt.toFixed(2)}</td>
                        <td>{peak.drift.toFixed(2)}</td>
                        <td>{peak.mz.toFixed(4)}</td>
                        <td>{peak.intensity.toExponential(2)}</td>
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

export default LcimmsMainView;
