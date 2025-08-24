// frontend/src/components/layout/Footer.tsx
import React from "react";
import { Row, Col, ProgressBar } from "react-bootstrap";
import "../../styles/main.css";

interface Task {
  label: string;
  progress: number;
}

const Footer: React.FC = () => {
  // Mock tasks - in real app, subscribe to WebSocket / API for job updates
  const tasks: Task[] = [
    { label: "Processing", progress: 65 },
    { label: "Analysis", progress: 30 },
    { label: "Export", progress: 0 },
  ];

  return (
    <footer className="msdial-footer bg-light border-top">
      <Row className="align-items-center g-2 flex-nowrap px-3">
        {tasks.map((task, index) => (
          <Col key={index} xs="auto">
            <div className="d-flex align-items-center">
              <small className="me-2">{task.label}</small>
              <ProgressBar
                now={task.progress}
                style={{ width: "80px", height: "10px" }}
              />
            </div>
          </Col>
        ))}
      </Row>
    </footer>
  );
};

export default Footer;
