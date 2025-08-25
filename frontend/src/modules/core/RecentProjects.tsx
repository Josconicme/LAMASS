// frontend/src/modules/core/RecentProjects.tsx
import React, { useEffect, useState } from "react";
import { Card, ListGroup, Button, Spinner } from "react-bootstrap";
import apiClient from "../../api/client";
import { RecentProjectsProps } from "../../types/ComponentInterfaces";

interface Project {
  id: string;
  name: string;
  path: string;
  created_at: string;
  type: string;
}

const RecentProjects: React.FC<RecentProjectsProps> = ({ setCurrentView }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Load recent projects from API
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const data = await apiClient.get<Project[]>("/projects/recent");
        setProjects(data);
      } catch (err) {
        console.error("Failed to fetch recent projects:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <Card className="shadow-sm">
      <Card.Header>
        <h5 className="mb-0">Open Recent Projects</h5>
      </Card.Header>

      {loading ? (
        <div className="d-flex justify-content-center p-4">
          <Spinner animation="border" role="status" />
        </div>
      ) : (
        <ListGroup variant="flush">
          {projects.length > 0 ? (
            projects.map((project) => (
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
          ) : (
            <ListGroup.Item className="text-muted text-center p-4">
              No recent projects found
            </ListGroup.Item>
          )}
        </ListGroup>
      )}
    </Card>
  );
};

export default RecentProjects;