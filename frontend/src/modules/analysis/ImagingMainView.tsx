// frontend/src/modules/analysis/ImagingMainView.tsx
import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card, Button, Form, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";

interface IonImage {
  mz: number;
  intensity: number[][];
  width: number;
  height: number;
}

// Simple heatmap component to replace react-plotly.js
const SimpleHeatmap: React.FC<{
  data: number[][],
  colorscale: string,
  title: string
}> = ({ data, colorscale, title }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = 400;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const rows = data.length;
    const cols = data[0]?.length || 0;
    
    if (rows === 0 || cols === 0) return;

    // Find min and max values
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (data[i][j] < min) min = data[i][j];
        if (data[i][j] > max) max = data[i][j];
      }
    }

    const cellWidth = canvas.width / cols;
    const cellHeight = canvas.height / rows;

    // Simple colormap (grayscale as fallback)
    const getColor = (value: number): string => {
      if (max === min) return 'rgb(0, 0, 0)';
      const normalized = (value - min) / (max - min);
      
      // Simple color mapping based on colorscale
      switch (colorscale.toLowerCase()) {
        case 'viridis':
          return `hsl(${240 + normalized * 60}, 100%, ${20 + normalized * 60}%)`;
        case 'hot':
          return `hsl(${60 * (1 - normalized)}, 100%, ${normalized * 50}%)`;
        case 'greys':
          const gray = Math.round(normalized * 255);
          return `rgb(${gray}, ${gray}, ${gray})`;
        default:
          return `hsl(240, ${normalized * 100}%, ${20 + normalized * 60}%)`;
      }
    };

    // Draw heatmap
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const value = data[i][j];
        const color = getColor(value);
        
        ctx.fillStyle = color;
        ctx.fillRect(j * cellWidth, i * cellHeight, cellWidth, cellHeight);
      }
    }

  }, [data, colorscale, title]);

  return (
    <div style={{ width: "100%", height: "70vh" }}>
      <h6 className="text-center mb-3">{title}</h6>
      <canvas 
        ref={canvasRef} 
        style={{ 
          width: "100%", 
          height: "400px",
          border: "1px solid #ddd"
        }} 
      />
    </div>
  );
};

const ImagingMainView: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [mzValue, setMzValue] = useState<number>(500); // default m/z
  const [ionImage, setIonImage] = useState<IonImage | null>(null);
  const [colormap, setColormap] = useState<string>("Viridis");

  /** Fetch ion image data from backend */
  const fetchIonImage = async (mz: number) => {
    try {
      setLoading(true);
      const data = await apiClient.get<IonImage>(`/analysis/imaging?mz=${mz}`);
      setIonImage(data);
    } catch (err) {
      console.error("Failed to fetch ion image", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIonImage(mzValue);
  }, [mzValue]);

  return (
    <div className="imaging-main-view p-3">
      <Row>
        {/* Left Control Panel */}
        <Col md={3}>
          <Card className="mb-3">
            <Card.Header>
              <strong>Imaging Controls</strong>
            </Card.Header>
            <Card.Body>
              {/* m/z Selector */}
              <Form.Group className="mb-3">
                <Form.Label>m/z value</Form.Label>
                <Form.Control
                  type="number"
                  value={mzValue}
                  onChange={(e) => setMzValue(Number(e.target.value))}
                  step={0.1}
                  min={50}
                  max={2000}
                />
              </Form.Group>

              {/* Colormap Selector */}
              <Form.Group className="mb-3">
                <Form.Label>Colormap</Form.Label>
                <Form.Select
                  value={colormap}
                  onChange={(e) => setColormap(e.target.value)}
                >
                  <option value="Viridis">Viridis</option>
                  <option value="Cividis">Cividis</option>
                  <option value="Hot">Hot</option>
                  <option value="Jet">Jet</option>
                  <option value="Greys">Greys</option>
                </Form.Select>
              </Form.Group>

              {/* Actions */}
              <div className="d-grid gap-2">
                <Button
                  variant="primary"
                  disabled={loading}
                  onClick={() => fetchIonImage(mzValue)}
                >
                  {loading ? (
                    <>
                      <Spinner
                        animation="border"
                        size="sm"
                        className="me-2"
                      />
                      Loading
                    </>
                  ) : (
                    "Load Image"
                  )}
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Right Image Viewer */}
        <Col md={9}>
          <Card>
            <Card.Header>
              <strong>Imaging Viewer</strong>
            </Card.Header>
            <Card.Body>
              {ionImage ? (
                <SimpleHeatmap
                  data={ionImage.intensity}
                  colorscale={colormap}
                  title={`Ion image @ m/z ${ionImage.mz.toFixed(2)}`}
                />
              ) : (
                <div className="text-center p-5">
                  <p className="text-muted">
                    Enter an m/z value and click <strong>Load Image</strong>.
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ImagingMainView;