// frontend/src/modules/viewer/ImagingViewer.tsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import { Card, Button, Row, Col, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";

interface ImagingData {
  intensityMatrix: number[][];  // 2D pixel matrix
  mz: number;                   // m/z value for visualization
  width: number;                 // image width
  height: number;                // image height
}

const ImagingViewer: React.FC = () => {
  const [imagingData, setImagingData] = useState<ImagingData | null>(null);
  const [loading, setLoading] = useState(false);

  // Example: Fetch default image (mz = 500)
  const fetchImagingData = async (mzValue: number = 500) => {
    try {
      setLoading(true);
      const data = await apiClient.get<ImagingData>(`/analysis/imaging?mz=${mzValue}`);
      setImagingData(data);
    } catch (err) {
      console.error("Failed to load imaging data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImagingData(); // load initial image
  }, []);

  return (
    <Card className="mt-3">
      <Card.Header>
        <Row className="align-items-center">
          <Col>
            <h5 className="mb-0">Imaging Viewer</h5>
          </Col>
          <Col xs="auto">
            <Button variant="outline-primary" onClick={() => fetchImagingData(800)}>
              Load m/z 800
            </Button>
          </Col>
        </Row>
      </Card.Header>
      <Card.Body>
        {loading && (
          <div className="text-center my-4">
            <Spinner animation="border" role="status" />
            <div>Loading imaging data...</div>
          </div>
        )}

        {!loading && imagingData && (
          <Plot
            data={[
              {
                z: imagingData.intensityMatrix,
                type: "heatmap",
                colorscale: "Jet",
                showscale: true,
              },
            ]}
            layout={{
              title: {
                text: `Ion Image (m/z ${imagingData.mz.toFixed(2)})`,  // FIX: Wrap in object
                font: { size: 16 }
              },
              autosize: true,
              margin: { l: 40, r: 40, t: 40, b: 40 },
              xaxis: {
                title: { text: "X pixels" }  // FIX: Wrap in object
              },
              yaxis: {
                title: { text: "Y pixels" },  // FIX: Wrap in object
                autorange: "reversed"
              },
            }}
            config={{
              responsive: true,
              displayModeBar: true,
            }}
            style={{ width: "100%", height: "600px" }}
          />
        )}

        {!loading && !imagingData && (
          <div className="text-muted text-center">No imaging data available.</div>
        )}
      </Card.Body>
    </Card>
  );
};

export default ImagingViewer;
