// frontend/src/components/core/WelcomeScreen.js
import React from "react";
import { Row, Col, Button, Image, Card } from "react-bootstrap";
import RecentProjects from "./RecentProjects";

const WelcomeScreen = ({ setCurrentView }) => {
  return (
    <div className="welcome-screen h-100">
      <Row className="h-100">
        {/* Left Panel - Logo and Branding */}
        <Col md={4} className="text-center d-flex flex-column justify-content-center">
          <div className="brand-section">
            <Image
              src="/msdial_icon.png"
              width={240}
              className="mb-4"
              alt="MS-DIAL Logo"
            />
            <h1 className="display-3 fw-bold text-primary">MS-DIAL</h1>
            <p className="fs-4 text-muted">v5.0.0</p>
          </div>
        </Col>

        {/* Center Panel - Action Buttons */}
        <Col md={3} className="d-flex flex-column justify-content-center">
          <div className="d-grid gap-4 action-buttons">
            <Button
              variant="outline-primary"
              size="lg"
              className="p-4 text-start"
              onClick={() => setCurrentView("new-project")}
            >
              <div className="d-flex align-items-center">
                <span className="fs-2 me-3">📁</span>
                <div>
                  <div className="fs-5 fw-bold">New project</div>
                  <small className="text-muted">Start new project</small>
                </div>
              </div>
            </Button>

            <Button
              variant="outline-primary"
              size="lg"
              className="p-4 text-start"
              onClick={() => setCurrentView("load-project")}
            >
              <div className="d-flex align-items-center">
                <span className="fs-2 me-3">📂</span>
                <div>
                  <div className="fs-5 fw-bold">Load project</div>
                  <small className="text-muted">Open existing project</small>
                </div>
              </div>
            </Button>
          </div>
        </Col>

        {/* Right Panel - Recent Projects */}
        <Col md={5} className="d-flex flex-column justify-content-center">
          <Card>
            <RecentProjects setCurrentView={setCurrentView} />
          </Card>
        </Col>
      </Row>

      {/* Social Links Footer */}
      <Row className="social-links fixed-bottom p-3 bg-light">
        <Col className="text-center">
          <a
            href="https://github.com/systemsomicslab/MsdialWorkbench"
            className="text-decoration-none mx-3"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="fs-5">GitHub</span>
          </a>
          <a
            href="https://www.youtube.com/@msdialproject"
            className="text-decoration-none mx-3"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="fs-5">YouTube</span>
          </a>
          <a
            href="https://twitter.com/msdial_project"
            className="text-decoration-none mx-3"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="fs-5">Twitter</span>
          </a>
          <Button
            variant="link"
            className="text-decoration-none mx-3"
            onClick={() => setCurrentView("tutorial")}
          >
            <span className="fs-5">Tutorial</span>
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default WelcomeScreen;
