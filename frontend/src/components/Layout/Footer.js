// frontend/src/components/layout/Footer.js
import React from "react";
import { Row, Col, ProgressBar } from "react-bootstrap";
import "../../styles/main.css";

/**
 * Footer component with task progress bars
 * Mirrors the WPF footer status bar in MSDIAL
 */
const Footer = () => {
  // Example task progress values
  const tasks = [
    { label: "Processing", progress: 65 },
    { label: "Analysis", progress: 30 },
    { label: "Export", progress: 0 },
  ];

  return (
    <div className="msdial-footer bg-light border-top px-3 py-2">
      <Row className="align-items-center g-3">
        {tasks.map((task, index) => (
          <Col key={index} xs="auto" className="d-flex align-items-center">
            <small className="me-2 text-muted">{task.label}</small>
            <ProgressBar
              now={task.progress}
              style={{ width: "80px", height: "10px" }}
              animated
              variant={task.progress === 100 ? "success" : "primary"}
            />
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Footer;
