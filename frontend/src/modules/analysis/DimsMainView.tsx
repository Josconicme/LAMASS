// frontend/src/modules/analysis/DimsMainView.tsx
import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card, Table, Button, Form } from "react-bootstrap";
import apiClient from "../../api/client";

interface Peak {
  id: string;
  mz: number;
  rt: number;
  intensity: number;
  annotation?: string;
}

// Simple chart component to replace react-plotly.js
const SimpleChart: React.FC<{
  data: { x: number[], y: number[] },
  layout: { title?: string, xaxis?: { title: string }, yaxis?: { title: string } },
  color?: string
}> = ({ data, layout, color = "blue" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set up margins
    const margin = { top: 20, right: 20, bottom: 40, left: 50 };
    const width = canvas.width - margin.left - margin.right;
    const height = canvas.height - margin.top - margin.bottom;

    // Find data ranges
    const xMin = Math.min(...data.x);
    const xMax = Math.max(...data.x);
    const yMin = Math.min(...data.y);
    const yMax = Math.max(...data.y);

    // Scale functions
    const xScale = (x: number) => margin.left + ((x - xMin) / (xMax - xMin)) * width;
    const yScale = (y: number) => margin.top + height - ((y - yMin) / (yMax - yMin)) * height;

    // Draw axes
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1;
    
    // X-axis
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top + height);
    ctx.lineTo(margin.left + width, margin.top + height);
    ctx.stroke();

    // Y-axis
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + height);
    ctx.stroke();

    // Draw data
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    data.x.forEach((x, i) => {
      const canvasX = xScale(x);
      const canvasY = yScale(data.y[i]);
      
      if (i === 0) {
        ctx.moveTo(canvasX, canvasY);
      } else {
        ctx.lineTo(canvasX, canvasY);
      }
    });
    
    ctx.stroke();

    // Draw points
    ctx.fillStyle = color;
    data.x.forEach((x, i) => {
      const canvasX = xScale(x);
      const canvasY = yScale(data.y[i]);
      ctx.beginPath();
      ctx.arc(canvasX, canvasY, 3, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw labels
    ctx.fillStyle = "#333";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    
    // X-axis label
    if (layout.xaxis?.title) {
      ctx.fillText(layout.xaxis.title, margin.left + width / 2, canvas.height - 5);
    }
    
    // Y-axis label (rotated)
    if (layout.yaxis?.title) {
      ctx.save();
      ctx.translate(15, margin.top + height / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(layout.yaxis.title, 0, 0);
      ctx.restore();
    }

  }, [data, layout, color]);

  return <canvas ref={canvasRef} width={400} height={250} style={{ width: "100%", maxWidth: "400px", border: "1px solid #ddd" }} />;
};

const DimsMainView: React.FC = () => {
  const [peaks, setPeaks] = useState<Peak[]>([]);
  const [selectedPeak, setSelectedPeak] = useState<Peak | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Load peak data from backend
  useEffect(() => {
    const fetchPeaks = async () => {
      setLoading(true);
      try {
        const data = await apiClient.get<Peak[]>("/analysis/dims/peaks");
        setPeaks(data);
      } catch (err) {
        console.error("Error fetching peaks", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPeaks();
  }, []);

  return (
    <div className="dims-main-view">
      <Row>
        {/* Left: Peak Table */}
        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>DIMS Peak Table</span>
              <Form.Control
                type="text"
                placeholder="Filter..."
                size="sm"
                style={{ width: "200px" }}
              />
            </Card.Header>
            <Card.Body style={{ maxHeight: "60vh", overflowY: "auto" }}>
              {loading ? (
                <div>Loading peaks...</div>
              ) : (
                <Table striped hover size="sm" bordered>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>m/z</th>
                      <th>RT</th>
                      <th>Intensity</th>
                      <th>Annotation</th>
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
                            selectedPeak?.id === peak.id ? "#d6eaff" : "inherit",
                        }}
                      >
                        <td>{peak.id}</td>
                        <td>{peak.mz.toFixed(4)}</td>
                        <td>{peak.rt.toFixed(2)}</td>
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

        {/* Right: Spectrum & Chromatogram */}
        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Header>
              Spectrum Viewer
              {selectedPeak && (
                <span className="ms-2 text-muted">
                  (m/z {selectedPeak.mz.toFixed(4)})
                </span>
              )}
            </Card.Header>
            <Card.Body>
              {selectedPeak ? (
                <SimpleChart
                  data={{
                    x: [selectedPeak.mz - 0.1, selectedPeak.mz, selectedPeak.mz + 0.1],
                    y: [0, selectedPeak.intensity, 0]
                  }}
                  layout={{
                    xaxis: { title: "m/z" },
                    yaxis: { title: "Intensity" }
                  }}
                  color="blue"
                />
              ) : (
                <div className="text-muted">Select a peak to view spectrum</div>
              )}
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header>Chromatogram Viewer</Card.Header>
            <Card.Body>
              {selectedPeak ? (
                <SimpleChart
                  data={{
                    x: Array.from({ length: 50 }, (_, i) => i / 2), // fake RT
                    y: Array.from({ length: 50 }, () =>
                      Math.random() * selectedPeak.intensity
                    )
                  }}
                  layout={{
                    xaxis: { title: "RT (min)" },
                    yaxis: { title: "Intensity" }
                  }}
                  color="green"
                />
              ) : (
                <div className="text-muted">Select a peak to view chromatogram</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Action Buttons */}
      <Row className="mt-3">
        <Col className="text-end">
          <Button
            variant="primary"
            disabled={!selectedPeak}
            onClick={() => console.log("Export peak", selectedPeak)}
          >
            Export Peak
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default DimsMainView;