// frontend/src/modules/core/WelcomeScreen.tsx
import React, { useEffect, useState } from "react";
import { Row, Col, Button, Card, Image, ListGroup, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";
import { WelcomeScreenProps } from "../../types/ComponentInterfaces";

interface Project {
  id: string;
  name: string;
  path: string;
  created_at: string;
  type: string;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ setCurrentView }) => {
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch recent projects from backend
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const projects = await apiClient.get<Project[]>("/projects/recent");
        setRecentProjects(projects);
      } catch (error) {
        console.error("Failed to fetch projects", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="welcome-screen">
      <Row className="h-100">
        {/* Left Panel - Logo and Branding */}
        <Col md={4} className="text-center d-flex flex-column justify-content-center">
          <div className="brand-section">
            <Image
              src="/msdial_icon.png"
              width={200}
              className="mb-4"
              alt="MS-DIAL Logo"
            />
            <h1 className="display-4 fw-bold text-primary">MS-DIAL</h1>
            <p className="fs-4 text-muted">v5.0.0 (Web Edition)</p>
          </div>
        </Col>

        {/* Center Panel - Action Buttons */}
        <Col md={3} className="action-buttons d-flex flex-column justify-content-center">
          <div className="d-grid gap-4">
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
                  <small className="text-muted">Start a new project</small>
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
                  <small className="text-muted">Open an existing project</small>
                </div>
              </div>
            </Button>
          </div>
        </Col>

        {/* Right Panel - Recent Projects */}
        <Col md={5} className="d-flex flex-column justify-content-center">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Open recent projects</h5>
            </Card.Header>
            <ListGroup variant="flush">
              {loading ? (
                <ListGroup.Item className="text-center p-4">
                  <Spinner animation="border" size="sm" /> Loading...
                </ListGroup.Item>
              ) : recentProjects.length === 0 ? (
                <ListGroup.Item className="p-4 text-center text-muted">
                  No recent projects found.
                </ListGroup.Item>
              ) : (
                recentProjects.map((project) => (
                  <ListGroup.Item key={project.id} className="p-3">
                    <Button
                      variant="outline-light"
                      className="text-start w-100 p-0"
                      onClick={() => setCurrentView("analysis")}
                    >
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div className="fw-bold">{project.name}</div>
                          <small className="text-muted">{project.path}</small>
                        </div>
                        <small className="text-muted">
                          {new Date(project.created_at).toLocaleString()}
                        </small>
                      </div>
                    </Button>
                  </ListGroup.Item>
                ))
              )}
            </ListGroup>
          </Card>
        </Col>
      </Row>

      {/* Social Links Footer */}
      <Row className="social-links fixed-bottom p-3 bg-light">
        <Col className="text-center">
          <a
            href="https://github.com/systemsomicslab/MsdialWorkbench"
            target="_blank"
            rel="noreferrer"
            className="text-decoration-none mx-3"
          >
            <span className="fs-5">GitHub</span>
          </a>
          <a
            href="https://www.youtube.com/@msdialproject"
            target="_blank"
            rel="noreferrer"
            className="text-decoration-none mx-3"
          >
            <span className="fs-5">YouTube</span>
          </a>
          <a
            href="https://twitter.com/msdial_project"
            target="_blank"
            rel="noreferrer"
            className="text-decoration-none mx-3"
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