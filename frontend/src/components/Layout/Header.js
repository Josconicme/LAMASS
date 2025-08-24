import React from "react";
import { Navbar, Nav, Container } from "react-bootstrap";

/**
 * Header (Ribbon-style menu) for MSDIAL Web App
 * Replicates the desktop app's ribbon bar with menus like File, Edit, View, Analysis, Tools, Help.
 */
const Header = ({ currentView, setCurrentView }) => {
  return (
    <Navbar
      bg="primary"
      variant="dark"
      expand="lg"
      className="msdial-header shadow-sm"
    >
      <Container fluid>
        {/* Brand / Logo */}
        <Navbar.Brand
          className="d-flex align-items-center"
          onClick={() => setCurrentView("welcome")}
          style={{ cursor: "pointer" }}
        >
          <img
            src="/msdial_icon.png"
            width="32"
            height="32"
            className="d-inline-block align-top me-2"
            alt="MS-DIAL"
          />
          <span className="fw-bold">MS-DIAL</span>
        </Navbar.Brand>

        {/* Mobile toggle */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          {/* Ribbon Menu Tabs */}
          <Nav className="me-auto">
            <Nav.Link
              active={currentView === "file"}
              onClick={() => setCurrentView("file")}
            >
              <strong>File</strong>
            </Nav.Link>

            <Nav.Link
              active={currentView === "edit"}
              onClick={() => setCurrentView("edit")}
            >
              <strong>Edit</strong>
            </Nav.Link>

            <Nav.Link
              active={currentView === "view"}
              onClick={() => setCurrentView("view")}
            >
              <strong>View</strong>
            </Nav.Link>

            <Nav.Link
              active={currentView === "analysis"}
              onClick={() => setCurrentView("analysis")}
            >
              <strong>Analysis</strong>
            </Nav.Link>

            <Nav.Link
              active={currentView === "tools"}
              onClick={() => setCurrentView("tools")}
            >
              <strong>Tools</strong>
            </Nav.Link>

            <Nav.Link
              active={currentView === "help"}
              onClick={() => setCurrentView("help")}
            >
              <strong>Help</strong>
            </Nav.Link>
          </Nav>

          {/* Quick Access Toolbar (icons on right side) */}
          <Nav>
            <Nav.Link title="Settings">
              <span className="fs-5">⚙️</span>
            </Nav.Link>
            <Nav.Link title="Search">
              <span className="fs-5">🔍</span>
            </Nav.Link>
            <Nav.Link title="Statistics">
              <span className="fs-5">📊</span>
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
