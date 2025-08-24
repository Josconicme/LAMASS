import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert } from "react-bootstrap";
import apiClient from "../../api/client";

type NormalizationMethod =
  | "none"
  | "tic"
  | "internal_standard"
  | "median"
  | "quantile";

const Normalization: React.FC = () => {
  const [method, setMethod] = useState<NormalizationMethod>("none");
  const [internalStandard, setInternalStandard] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const payload = {
        method,
        options:
          method === "internal_standard"
            ? { compound: internalStandard }
            : {},
      };

      const result = await apiClient.post("/processing/normalize", payload);

      setMessage(`Normalization completed: ${JSON.stringify(result)}`);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-3 shadow-sm">
      <Card.Header>
        <h5 className="mb-0">Normalization</h5>
      </Card.Header>
      <Card.Body>
        <Form>
          {/* Method Selection */}
          <Form.Group as={Row} className="mb-3">
            <Form.Label column sm={3}>
              Normalization method
            </Form.Label>
            <Col sm={9}>
              <Form.Select
                value={method}
                onChange={(e) => setMethod(e.target.value as NormalizationMethod)}
              >
                <option value="none">None</option>
                <option value="tic">TIC (Total Ion Current)</option>
                <option value="internal_standard">Internal Standard</option>
                <option value="median">Median Normalization</option>
                <option value="quantile">Quantile Normalization</option>
              </Form.Select>
            </Col>
          </Form.Group>

          {/* Internal Standard input if selected */}
          {method === "internal_standard" && (
            <Form.Group as={Row} className="mb-3">
              <Form.Label column sm={3}>
                Compound
              </Form.Label>
              <Col sm={9}>
                <Form.Control
                  type="text"
                  value={internalStandard}
                  placeholder="Enter internal standard compound"
                  onChange={(e) => setInternalStandard(e.target.value)}
                />
              </Col>
            </Form.Group>
          )}

          {/* Action Buttons */}
          <div className="d-flex justify-content-end">
            <Button
              variant="secondary"
              className="me-2"
              onClick={() => {
                setMethod("none");
                setInternalStandard("");
                setMessage(null);
              }}
            >
              Reset
            </Button>
            <Button
              variant="primary"
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? "Applying..." : "Apply"}
            </Button>
          </div>
        </Form>

        {/* Response Message */}
        {message && (
          <Alert
            variant={message.startsWith("Error") ? "danger" : "success"}
            className="mt-3"
          >
            {message}
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
};

export default Normalization;
