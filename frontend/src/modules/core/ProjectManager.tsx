// frontend/src/modules/core/ProjectManager.tsx
import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Form,
  ListGroup,
  Modal,
  Spinner,
  Row,
  Col,
} from "react-bootstrap";
import apiClient from "../../api/client";
import { ProjectManagerProps } from "../../types/ComponentInterfaces";

interface Project {
  id: string;
  name: string;
  path: string;
  created_at: string;
  type: string;
}

const ProjectManager: React.FC<ProjectManagerProps> = ({ setCurrentView }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [uploading, setUploading] = useState(false);

  // Fetch projects from backend
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Project[]>("/projects/recent");
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch projects", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Handle creating new project
  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;
    try {
      const project = await apiClient.post<Project>("/projects", {
        name: newProjectName,
        type: "generic",
      });
      setProjects([project, ...projects]);
      setNewProjectName("");
      setShowNewModal(false);
    } catch (err) {
      console.error("Failed to create project", err);
    }
  };

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setUploading(true);

    try {
      const response = await apiClient.upload<{ message: string }>(
        "/projects/upload",
        file
      );
      console.log("Upload success:", response);
      fetchProjects(); // refresh projects
    } catch (err) {
      console.error("File upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="project-manager p-3">
      <Row className="mb-3">
        <Col>
          <h3 className="fw-bold">Project Manager</h3>
        </Col>
        <Col className="text-end">
          <Button variant="primary" onClick={() => setShowNewModal(true)}>
            New Project
          </Button>
          <Form.Label className="btn btn-outline-secondary ms-2 mb-0">
            Upload Project
            <Form.Control
              type="file"
              hidden
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </Form.Label>
        </Col>
      </Row>

      {/* Project list */}
      <Card>
        <Card.Header>Recent Projects</Card.Header>
        <ListGroup variant="flush">
          {loading ? (
            <div className="text-center p-3">
              <Spinner animation="border" />
            </div>
          ) : projects.length > 0 ? (
            projects.map((project) => (
              <ListGroup.Item
                key={project.id}
                action
                onClick={() => setCurrentView("analysis")}
              >
                <div className="d-flex justify-content-between">
                  <div>
                    <div className="fw-bold">{project.name}</div>
                    <small className="text-muted">{project.path}</small>
                  </div>
                  <small className="text-muted">
                    {new Date(project.created_at).toLocaleString()}
                  </small>
                </div>
              </ListGroup.Item>
            ))
          ) : (
            <div className="text-center p-3 text-muted">
              No projects found. Create or upload one.
            </div>
          )}
        </ListGroup>
      </Card>

      {/* New Project Modal */}
      <Modal show={showNewModal} onHide={() => setShowNewModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>New Project</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="projectName">
            <Form.Label>Project Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter project name"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNewModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateProject}>
            Create
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ProjectManager;