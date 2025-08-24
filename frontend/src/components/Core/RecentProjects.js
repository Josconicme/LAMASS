// frontend/src/modules/core/RecentProjects.js
import React, { useEffect, useState } from "react";
import { Card, ListGroup, Button, Spinner, Alert } from "react-bootstrap";
import apiClient from "../../api/client";

const RecentProjects = ({ setCurrentView }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch recent projects from backend
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await apiClient.get("/projects/recent");
        setProjects(data);
      } catch (err) {
        setError("Failed to load recent projects.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  return (
    <Card className="shadow-sm">
      <Card.Header>
        <h5 className="mb-0">Open recent projects</h5>
      </Card.Header>

      {loading ? (
        <div className="text-center p-4">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : error ? (
        <Alert variant="danger" className="m-3">
          {error}
        </Alert>
      ) : projects.length === 0 ? (
        <div className="text-center text-muted p-4">No recent projects found.</div>
      ) : (
        <ListGroup variant="flush">
          {projects.map((project) => (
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
          ))}
        </ListGroup>
      )}
    </Card>
  );
};

export default RecentProjects;
