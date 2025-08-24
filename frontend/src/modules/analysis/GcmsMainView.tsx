import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card, Table, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";

interface Peak {
  id: string;
  rt: number;      // retention time
  mz: number;      // mass/charge
  intensity: number;
  compound?: string;
}

// Simple chart component to replace react-plotly.js
const SimpleChart: React.FC<{
  data: { x: number[], y: number[] },
  layout: { title?: string, xaxis?: { title: string }, yaxis?: { title: string } },
  type?: 'line' | 'bar',
  color?: string,
  height?: number
}> = ({ data, layout, type = 'line', color = "blue", height = 300 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear canvas
    ctx.clearRect(0, 0, canvas.offsetWidth, height);

    // Set up margins
    const margin = { top: 20, right: 20, bottom: 40, left: 60 };
    const width = canvas.offsetWidth - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;

    if (data.x.length === 0 || data.y.length === 0) return;

    // Find data ranges
    const xMin = Math.min(...data.x);
    const xMax = Math.max(...data.x);
    const yMin = Math.min(...data.y);
    const yMax = Math.max(...data.y);

    // Add padding to y-axis
    const yPadding = (yMax - yMin) * 0.1;
    const yMinPadded = yMin - yPadding;
    const yMaxPadded = yMax + yPadding;

    // Scale functions
    const xScale = (x: number) => margin.left + ((x - xMin) / (xMax - xMin)) * width;
    const yScale = (y: number) => margin.top + plotHeight - ((y - yMinPadded) / (yMaxPadded - yMinPadded)) * plotHeight;

    // Draw axes
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1;
    
    // X-axis
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top + plotHeight);
    ctx.lineTo(margin.left + width, margin.top + plotHeight);
    ctx.stroke();

    // Y-axis
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + plotHeight);
    ctx.stroke();

    // Draw grid lines (optional)
    ctx.strokeStyle = "#eee";
    ctx.lineWidth = 0.5;
    
    // Vertical grid lines
    for (let i = 1; i < 10; i++) {
      const x = margin.left + (width / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + plotHeight);
      ctx.stroke();
    }
    
    // Horizontal grid lines
    for (let i = 1; i < 10; i++) {
      const y = margin.top + (plotHeight / 10) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + width, y);
      ctx.stroke();
    }

    // Draw data
    if (type === 'bar') {
      // Bar chart
      ctx.fillStyle = color;
      const barWidth = width / data.x.length * 0.8;
      
      data.x.forEach((x, i) => {
        const canvasX = xScale(x) - barWidth / 2;
        const canvasY = yScale(data.y[i]);
        const barHeight = margin.top + plotHeight - canvasY;
        
        ctx.fillRect(canvasX, canvasY, barWidth, barHeight);
      });
    } else {
      // Line chart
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
    }

    // Draw labels
    ctx.fillStyle = "#333";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    
    // X-axis label
    if (layout.xaxis?.title) {
      ctx.fillText(layout.xaxis.title, margin.left + width / 2, height - 5);
    }
    
    // Y-axis label (rotated)
    if (layout.yaxis?.title) {
      ctx.save();
      ctx.translate(15, margin.top + plotHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(layout.yaxis.title, 0, 0);
      ctx.restore();
    }

    // Draw axis ticks and labels
    ctx.fillStyle = "#666";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";
    
    // X-axis ticks
    const xTicks = 5;
    for (let i = 0; i <= xTicks; i++) {
      const x = margin.left + (width / xTicks) * i;
      const value = xMin + ((xMax - xMin) / xTicks) * i;
      ctx.fillText(value.toFixed(1), x, margin.top + plotHeight + 15);
    }
    
    // Y-axis ticks
    ctx.textAlign = "right";
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
      const y = margin.top + plotHeight - (plotHeight / yTicks) * i;
      const value = yMinPadded + ((yMaxPadded - yMinPadded) / yTicks) * i;
      ctx.fillText(value.toExponential(1), margin.left - 5, y + 3);
    }

  }, [data, layout, type, color, height]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ 
        width: "100%", 
        height: `${height}px`,
        border: "1px solid #ddd",
        borderRadius: "4px"
      }} 
    />
  );
};

const GcmsMainView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [peaks, setPeaks] = useState<Peak[]>([]);
  const [selectedPeak, setSelectedPeak] = useState<Peak | null>(null);
  const [spectrum, setSpectrum] = useState<any[]>([]);
  const [chromatogram, setChromatogram] = useState<any[]>([]);

  /** Fetch peak table on mount */
  useEffect(() => {
    const fetchPeaks = async () => {
      try {
        const data = await apiClient.get<Peak[]>("/analysis/gcms/peaks");
        setPeaks(data);
      } catch (err) {
        console.error("Failed to load GC-MS peaks", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPeaks();
  }, []);

  /** Fetch spectrum + chromatogram when user selects a peak */
  const handleSelectPeak = async (peak: Peak) => {
    setSelectedPeak(peak);
    try {
      const spectrumData = await apiClient.get<any[]>(
        `/analysis/gcms/${peak.id}/spectrum`
      );
      const chromatogramData = await apiClient.get<any[]>(
        `/analysis/gcms/${peak.id}/chromatogram`
      );
      setSpectrum(spectrumData);
      setChromatogram(chromatogramData);
    } catch (err) {
      console.error("Failed to load spectrum or chromatogram", err);
    }
  };

  return (
    <div className="gcms-main-view p-3">
      <Row>
        {/* Left Panel: Peak Table */}
        <Col md={4}>
          <Card>
            <Card.Header>
              <strong>Detected Peaks</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {loading ? (
                <div className="text-center p-3">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table hover responsive size="sm" className="mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>RT (min)</th>
                      <th>m/z</th>
                      <th>Intensity</th>
                      <th>Compound</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peaks.map((peak) => (
                      <tr
                        key={peak.id}
                        onClick={() => handleSelectPeak(peak)}
                        style={{
                          cursor: "pointer",
                          backgroundColor:
                            selectedPeak?.id === peak.id ? "#e9f5ff" : "",
                        }}
                      >
                        <td>{peak.rt.toFixed(2)}</td>
                        <td>{peak.mz.toFixed(2)}</td>
                        <td>{peak.intensity.toExponential(2)}</td>
                        <td>{peak.compound || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Panel: Spectrum + Chromatogram */}
        <Col md={8}>
          <Row>
            <Col md={12} className="mb-3">
              <Card>
                <Card.Header>
                  <strong>Spectrum</strong>{" "}
                  {selectedPeak && `(Peak @ RT ${selectedPeak.rt.toFixed(2)} min)`}
                </Card.Header>
                <Card.Body>
                  {spectrum.length > 0 ? (
                    <SimpleChart
                      data={{
                        x: spectrum.map((p) => p.mz),
                        y: spectrum.map((p) => p.intensity)
                      }}
                      layout={{
                        xaxis: { title: "m/z" },
                        yaxis: { title: "Intensity" }
                      }}
                      type="bar"
                      color="blue"
                      height={300}
                    />
                  ) : (
                    <div className="text-muted">Select a peak to view spectrum</div>
                  )}
                </Card.Body>
              </Card>
            </Col>

            <Col md={12}>
              <Card>
                <Card.Header>
                  <strong>Chromatogram</strong>
                </Card.Header>
                <Card.Body>
                  {chromatogram.length > 0 ? (
                    <SimpleChart
                      data={{
                        x: chromatogram.map((p) => p.rt),
                        y: chromatogram.map((p) => p.intensity)
                      }}
                      layout={{
                        xaxis: { title: "Retention Time (min)" },
                        yaxis: { title: "Intensity" }
                      }}
                      type="line"
                      color="red"
                      height={300}
                    />
                  ) : (
                    <div className="text-muted">
                      Select a peak to view chromatogram
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </div>
  );
};

export default GcmsMainView;