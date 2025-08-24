import React, { useEffect, useState } from "react";
import { Row, Col, Button, Card, Table, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";

const ImagingAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

  // Fetch imaging results (stub API call)
  const fetchResults = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get("/analysis/imaging/results");
      setResults(data);
    } catch (err) {
      console.error("Failed to fetch imaging results", err);
    } finally {
      setLoading(false);
    }
  };

  // Load results on component mount
  useEffect(() => {
    fetchResults();
  }, []);

  return (
    <div className="imaging-analysis p-3">
      {/* Toolbar */}
      <Row className="mb-3">
        <Col>
          <Button variant="primary" onClick={fetchResults}>
            🔄 Refresh Results
          </Button>{" "}
          <Button variant="success">➕ Load Dataset</Button>{" "}
          <Button variant="outline-secondary">⚙️ Parameters</Button>
        </Col>
      </Row>

      {/* Main Content */}
      <Row>
        {/* Left Panel: Results Table */}
        <Col md={5}>
          <Card className="mb-3">
            <Card.Header>
              <strong>Imaging Results</strong>
            </Card.Header>
            <Card.Body className="p-0">
              {loading ? (
                <div className="d-flex justify-content-center p-4">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table hover responsive size="sm" className="mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Ion</th>
                      <th>m/z</th>
                      <th>RT</th>
                      <th>Intensity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, idx) => (
                      <tr
                        key={idx}
                        onClick={() => setSelectedImage(r)}
                        style={{ cursor: "pointer" }}
                      >
                        <td>{idx + 1}</td>
                        <td>{r.ion || "N/A"}</td>
                        <td>{r.mz?.toFixed(4)}</td>
                        <td>{r.rt?.toFixed(2)}</td>
                        <td>{r.intensity}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Right Panel: Image Viewer */}
        <Col md={7}>
          <Card>
            <Card.Header>
              <strong>Ion Image Viewer</strong>
            </Card.Header>
            <Card.Body className="text-center">
              {selectedImage ? (
                <img
                  src={selectedImage.imageUrl || "/placeholder.png"}
                  alt="Ion Image"
                  style={{ maxWidth: "100%", borderRadius: "8px" }}
                />
              ) : (
                <p className="text-muted">Select a result to view the ion image</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ImagingAnalysis;
