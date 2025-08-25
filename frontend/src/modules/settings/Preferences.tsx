// frontend/src/modules/settings/Preferences.tsx
import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Tab,
  Nav,
  Alert,
} from "react-bootstrap";

interface PreferencesState {
  theme: "light" | "dark";
  language: string;
  defaultTolerance: number;
  peakDetection: boolean;
  saveDirectory: string;
}

const Preferences: React.FC = () => {
  const [prefs, setPrefs] = useState<PreferencesState>({
    theme: "light",
    language: "en",
    defaultTolerance: 0.01,
    peakDetection: true,
    saveDirectory: "",
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const target = e.target;
    const { name, value, type } = target;

    // Type guard for checkbox elements
    const checked = type === "checkbox" ? (target as HTMLInputElement).checked : false;

    setPrefs({
      ...prefs,
      [name]: type === "checkbox" ? checked : value,
    });
    setSaved(false);
  };

  const handleSave = () => {
    // Here you would send prefs to the backend via API
    console.log("Saving preferences:", prefs);
    setSaved(true);
  };

  return (
    <Container fluid className="preferences p-3">
      <Card>
        <Card.Header>
          <h5 className="mb-0">Preferences</h5>
        </Card.Header>
        <Card.Body>
          <Tab.Container defaultActiveKey="general">
            <Row>
              {/* Left Nav */}
              <Col sm={3}>
                <Nav variant="pills" className="flex-column">
                  <Nav.Item>
                    <Nav.Link eventKey="general">General</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="analysis">Analysis</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="files">Files</Nav.Link>
                  </Nav.Item>
                </Nav>
              </Col>

              {/* Right Panel */}
              <Col sm={9}>
                <Tab.Content>
                  {/* General Settings */}
                  <Tab.Pane eventKey="general">
                    <Form>
                      <Form.Group as={Row} className="mb-3">
                        <Form.Label column sm={4}>
                          Theme
                        </Form.Label>
                        <Col sm={8}>
                          <Form.Select
                            name="theme"
                            value={prefs.theme}
                            onChange={handleChange as any}
                          >
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                          </Form.Select>
                        </Col>
                      </Form.Group>

                      <Form.Group as={Row} className="mb-3">
                        <Form.Label column sm={4}>
                          Language
                        </Form.Label>
                        <Col sm={8}>
                          <Form.Select
                            name="language"
                            value={prefs.language}
                            onChange={handleChange}
                          >
                            <option value="en">English</option>
                            <option value="jp">日本語</option>
                            <option value="cn">中文</option>
                          </Form.Select>
                        </Col>
                      </Form.Group>
                    </Form>
                  </Tab.Pane>

                  {/* Analysis Settings */}
                  <Tab.Pane eventKey="analysis">
                    <Form>
                      <Form.Group as={Row} className="mb-3">
                        <Form.Label column sm={4}>
                          Default Tolerance (Da)
                        </Form.Label>
                        <Col sm={8}>
                          <Form.Control
                            type="number"
                            step="0.001"
                            name="defaultTolerance"
                            value={prefs.defaultTolerance}
                            onChange={handleChange}
                          />
                        </Col>
                      </Form.Group>

                      <Form.Group as={Row} className="mb-3">
                        <Col sm={4}>Peak Detection</Col>
                        <Col sm={8}>
                          <Form.Check
                            type="checkbox"
                            name="peakDetection"
                            checked={prefs.peakDetection}
                            onChange={handleChange}
                            label="Enable automatic peak detection"
                          />
                        </Col>
                      </Form.Group>
                    </Form>
                  </Tab.Pane>

                  {/* File Settings */}
                  <Tab.Pane eventKey="files">
                    <Form>
                      <Form.Group as={Row} className="mb-3">
                        <Form.Label column sm={4}>
                          Default Save Directory
                        </Form.Label>
                        <Col sm={8}>
                          <Form.Control
                            type="text"
                            name="saveDirectory"
                            value={prefs.saveDirectory}
                            onChange={handleChange as any}
                            placeholder="e.g. /home/user/msdial_projects"
                          />
                        </Col>
                      </Form.Group>
                    </Form>
                  </Tab.Pane>
                </Tab.Content>
              </Col>
            </Row>
          </Tab.Container>

          {/* Save Button */}
          <div className="mt-4 d-flex justify-content-end">
            <Button variant="primary" onClick={handleSave}>
              Save Preferences
            </Button>
          </div>

          {/* Success Alert */}
          {saved && (
            <Alert variant="success" className="mt-3">
              Preferences saved successfully!
            </Alert>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Preferences;
