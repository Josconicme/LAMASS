// frontend/src/modules/processing/AlignmentOptions.tsx

import React, { useState } from "react";
import { Card, Form, Row, Col, Button } from "react-bootstrap";
import apiClient from "../../api/client";

interface AlignmentOptionsProps {
  onRunAlignment?: () => void;
}

const AlignmentOptions: React.FC<AlignmentOptionsProps> = ({ onRunAlignment }) => {
  const [options, setOptions] = useState({
    rtTolerance: 0.5,
    ms1Tolerance: 0.01,
    ms2Tolerance: 0.05,
    alignmentMethod: "linear",
    useInternalStd: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target;
    const { name, type, value } = target;
    
    // Type guard for checkbox elements
    const checked = type === "checkbox" ? (target as HTMLInputElement).checked : false;
    
    setOptions({
      ...options,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async () => {
    try {
      await apiClient.post("/processing/alignment", options);
      alert("Alignment started!");
      if (onRunAlignment) onRunAlignment();
    } catch (err) {
      console.error("Alignment error", err);
      alert("Failed to start alignment");
    }
  };

  return (
    <Card className="shadow-sm mb-3">
      <Card.Header className="bg-primary text-white">
        Alignment Options
      </Card.Header>
      <Card.Body>
        <Form>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>RT Tolerance (min)</Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  name="rtTolerance"
                  value={options.rtTolerance}
                  onChange={handleChange as any}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>MS1 Tolerance (Da)</Form.Label>
                <Form.Control
                  type="number"
                  step="0.001"
                  name="ms1Tolerance"
                  value={options.ms1Tolerance}
                  onChange={handleChange as any}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>MS2 Tolerance (Da)</Form.Label>
                <Form.Control
                  type="number"
                  step="0.001"
                  name="ms2Tolerance"
                  value={options.ms2Tolerance}
                  onChange={handleChange as any}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Alignment Method</Form.Label>
                <Form.Select
                  name="alignmentMethod"
                  value={options.alignmentMethod}
                  onChange={handleChange as any}
                >
                  <option value="linear">Linear</option>
                  <option value="lowess">LOWESS</option>
                  <option value="spline">Spline</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Use internal standards for alignment"
              name="useInternalStd"
              checked={options.useInternalStd}
              onChange={handleChange}
            />
          </Form.Group>

          <div className="d-flex justify-content-end">
            <Button variant="primary" onClick={handleSubmit}>
              Run Alignment
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default AlignmentOptions;