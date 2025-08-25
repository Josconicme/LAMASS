// frontend/src/modules/processing/PeakDetection.tsx

import React, { useState } from "react";
import { Card, Form, Row, Col, Button, InputGroup } from "react-bootstrap";
import apiClient from "../../api/client";

/**
 * Peak Detection Panel
 * This replicates the MSDIAL desktop application's Peak Detection settings
 * UI controls: intensity threshold, S/N threshold, smoothing, etc.
 */
const PeakDetection: React.FC = () => {
  // State for peak detection parameters
  const [parameters, setParameters] = useState({
    minimumPeakHeight: 1000,
    signalToNoiseThreshold: 5,
    smoothingMethod: "moving_average",
    smoothingLevel: 3,
    minimumPeakWidth: 5,
    detectNegativePeaks: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const { name, value, type } = target;
    
    // Type guard for checkbox elements
    const checked = type === "checkbox" ? (target as HTMLInputElement).checked : false;
    
    setParameters((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const result = await apiClient.post("/analysis/peak-detection", parameters);
      alert("Peak Detection started successfully!");
      console.log("Job result:", result);
    } catch (err) {
      console.error("Error submitting peak detection:", err);
      alert("Failed to start peak detection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Header>
        <h5 className="mb-0">Peak Detection Settings</h5>
      </Card.Header>
      <Card.Body>
        <Form>
          {/* Minimum Peak Height */}
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={4}>
              Minimum Peak Height
            </Form.Label>
            <Col sm={8}>
              <InputGroup>
                <Form.Control
                  type="number"
                  name="minimumPeakHeight"
                  value={parameters.minimumPeakHeight}
                  onChange={handleChange as any}
                  min={0}
                />
                <InputGroup.Text>intensity</InputGroup.Text>
              </InputGroup>
            </Col>
          </Form.Group>

          {/* Signal-to-Noise Threshold */}
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={4}>
              S/N Threshold
            </Form.Label>
            <Col sm={8}>
              <Form.Control
                type="number"
                name="signalToNoiseThreshold"
                value={parameters.signalToNoiseThreshold}
                onChange={handleChange as any}
                min={1}
              />
            </Col>
          </Form.Group>

          {/* Smoothing Method */}
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={4}>
              Smoothing Method
            </Form.Label>
            <Col sm={8}>
              <Form.Select
                name="smoothingMethod"
                value={parameters.smoothingMethod}
                onChange={handleChange as any}
              >
                <option value="moving_average">Moving Average</option>
                <option value="savitzky_golay">Savitzky-Golay</option>
                <option value="none">None</option>
              </Form.Select>
            </Col>
          </Form.Group>

          {/* Smoothing Level */}
          {parameters.smoothingMethod !== "none" && (
            <Form.Group as={Row} className="mb-3">
              <Form.Label column sm={4}>
                Smoothing Level
              </Form.Label>
              <Col sm={8}>
                <Form.Control
                  type="number"
                  name="smoothingLevel"
                  value={parameters.smoothingLevel}
                  onChange={handleChange as any}
                  min={1}
                  max={15}
                />
              </Col>
            </Form.Group>
          )}

          {/* Minimum Peak Width */}
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={4}>
              Minimum Peak Width
            </Form.Label>
            <Col sm={8}>
              <Form.Control
                type="number"
                name="minimumPeakWidth"
                value={parameters.minimumPeakWidth}
                onChange={handleChange as any}
                min={1}
              />
            </Col>
          </Form.Group>

          {/* Detect Negative Peaks */}
          <Form.Group as={Row} className="mb-3">
            <Col sm={{ span: 8, offset: 4 }}>
              <Form.Check
                type="checkbox"
                name="detectNegativePeaks"
                checked={parameters.detectNegativePeaks}
                onChange={handleChange}
              />
            </Col>
          </Form.Group>

          {/* Submit Button */}
          <Row>
            <Col sm={{ span: 8, offset: 4 }}>
              <Button
                variant="primary"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Running..." : "Run Peak Detection"}
              </Button>
            </Col>
          </Row>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default PeakDetection;