// frontend/src/components/common/LabeledContent.tsx
import React, { ReactNode } from "react";
import { Row, Col } from "react-bootstrap";
import "./LabeledContent.css";

interface LabeledContentProps {
  label: string;         // The label text
  children: ReactNode;   // The content (input, slider, etc.)
  labelWidth?: number;   // Bootstrap column size for label (default: 3)
  contentWidth?: number; // Bootstrap column size for content (default: 9)
  className?: string;    // Optional extra styling
}

/**
 * A reusable component to render a label + content row.
 * Mirrors the WPF "Label + Content" layout style.
 */
const LabeledContent: React.FC<LabeledContentProps> = ({
  label,
  children,
  labelWidth = 3,
  contentWidth = 9,
  className = "",
}) => {
  return (
    <Row className={`labeled-content align-items-center mb-2 ${className}`}>
      <Col xs={labelWidth} className="labeled-content-label text-muted fw-bold">
        {label}
      </Col>
      <Col xs={contentWidth} className="labeled-content-body">
        {children}
      </Col>
    </Row>
  );
};

export default LabeledContent;
