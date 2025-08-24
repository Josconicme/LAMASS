import React from "react";
import { Row, Col, Form } from "react-bootstrap";

export interface RangeSliderProps {
  label: string;                // Label for the slider (e.g. "Retention Time")
  min: number;                  // Minimum value
  max: number;                  // Maximum value
  step?: number;                // Step size (default 1)
  value: [number, number];      // Current range [min, max]
  unit?: string;                // Optional unit (e.g. "min", "m/z")
  onChange: (val: [number, number]) => void; // Callback when range changes
}

const RangeSlider: React.FC<RangeSliderProps> = ({
  label,
  min,
  max,
  step = 1,
  value,
  unit = "",
  onChange,
}) => {
  return (
    <div className="range-slider mb-3">
      <Row className="align-items-center">
        <Col xs={12}>
          <label className="fw-bold mb-2">{label}</label>
        </Col>

        {/* Numeric input fields */}
        <Col xs={5} className="d-flex">
          <Form.Control
            type="number"
            value={value[0]}
            min={min}
            max={value[1]}
            step={step}
            onChange={(e) =>
              onChange([Number(e.target.value), value[1]])
            }
          />
          {unit && <span className="ms-2 align-self-center">{unit}</span>}
        </Col>

        <Col xs={2} className="text-center">
          <span className="fw-bold">—</span>
        </Col>

        <Col xs={5} className="d-flex">
          <Form.Control
            type="number"
            value={value[1]}
            min={value[0]}
            max={max}
            step={step}
            onChange={(e) =>
              onChange([value[0], Number(e.target.value)])
            }
          />
          {unit && <span className="ms-2 align-self-center">{unit}</span>}
        </Col>
      </Row>

      {/* HTML5 Range inputs */}
      <Row className="mt-3">
        <Col>
          <div style={{ position: 'relative', height: '20px' }}>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value[0]}
              onChange={(e) => onChange([Number(e.target.value), value[1]])}
              style={{
                position: 'absolute',
                width: '100%',
                height: '5px',
                background: '#ddd',
                outline: 'none',
                opacity: 0.7,
                transition: 'opacity 0.2s',
                pointerEvents: 'auto',
                zIndex: 1
              }}
            />
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value[1]}
              onChange={(e) => onChange([value[0], Number(e.target.value)])}
              style={{
                position: 'absolute',
                width: '100%',
                height: '5px',
                background: 'transparent',
                outline: 'none',
                opacity: 0.7,
                transition: 'opacity 0.2s',
                pointerEvents: 'auto',
                zIndex: 2
              }}
            />
            {/* Range track visualization */}
            <div
              style={{
                position: 'absolute',
                left: `${((value[0] - min) / (max - min)) * 100}%`,
                width: `${((value[1] - value[0]) / (max - min)) * 100}%`,
                height: '5px',
                background: '#0d6efd',
                top: '7.5px',
                zIndex: 0,
                pointerEvents: 'none'
              }}
            />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default RangeSlider;