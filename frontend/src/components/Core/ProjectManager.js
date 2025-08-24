import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Form, Table } from "react-bootstrap";
import apiClient from "../../api/client";

/**
 * ProjectManager Component
 * Handles listing, creating, and uploading projects
 */
const ProjectManager = ({ setCurrentView }) => {
  const [projects, setProjects] = useState([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [uploadFile, setUploadFile] = useState(null);

  // Fetch projects from backend
  const fetchProjects = async () => {
    try {
      const data = await apiClient.get("/projects/recent");
      setProjects(data);
    } catch (err) {
      console.error("Failed to fetch projects", err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Create new project
  const handleCreateProject = async () => {
    if (!newProjectName) return;
    try {
      const project = await apiClient.post("/projects", {
        name: newProjectName,
        type: "generic",
      });
      setProjects([...projects, project]);
      setNewProjectName("");
    } catch (err) {
      console.error("Failed to create project", err);
    }
  };

  // Upload project file
  const handleUploadProject = async () => {
    if (!uploadFile) return;
    try {
      const result = await apiClient.upload("/projects/upload", uploadFile);
      console.log("Upload success", result);
      fetchProjects();
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  return (
    <Container fluid className="p-3">
      <Row>
        {/* Project List */}
        <Col md={8}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Projects</h5>
            </Card.Header>
            <Card.Body className="p-0">
              <Table hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Path</th>
                    <th>Created</th>
                    <th>Type</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-muted">
                        No projects found
                      </td>
                    </tr>
                  ) : (
                    projects.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.path}</td>
                        <td>{new Date(p.created_at).toLocaleString()}</td>
                        <td>{p.type}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => setCurrentView("analysis")}
                          >
                            Open
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        {/* Actions Panel */}
        <Col md={4}>
          <Card className="mb-4">
            <Card.Header>
              <h6>Create New Project</h6>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Control
                  type="text"
                  placeholder="Project name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                />
              </Form.Group>
              <Button
                variant="primary"
                className="w-100"
                onClick={handleCreateProject}
              >
                Create
              </Button>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h6>Upload Project</h6>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Control
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                />
              </Form.Group>
              <Button
                variant="success"
                className="w-100"
                onClick={handleUploadProject}
              >
                Upload
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ProjectManager;
