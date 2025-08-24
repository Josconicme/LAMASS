// frontend/src/components/layout/RibbonMenu.tsx
import React from "react";
import { Navbar, Nav, Container } from "react-bootstrap";

interface RibbonMenuProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

const RibbonMenu: React.FC<RibbonMenuProps> = ({ currentView, setCurrentView }) => {
  return (
    <Navbar
      bg="primary"
      variant="dark"
      expand="lg"
      className="msdial-ribbon shadow-sm"
    >
      <Container fluid>
        {/* Logo + Brand */}
        <Navbar.Brand
          onClick={() => setCurrentView("welcome")}
          className="d-flex align-items-center cursor-pointer"
        >
          <img
            src="/msdial_icon.png"
            alt="MS-DIAL"
            width={32}
            height={32}
            className="me-2"
          />
          <span className="fw-bold">MS-DIAL</span>
        </Navbar.Brand>

        {/* Collapsible Toggle (for smaller screens) */}
        <Navbar.Toggle aria-controls="ribbon-navbar" />

        <Navbar.Collapse id="ribbon-navbar">
          {/* Ribbon Tabs */}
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

          {/* Quick Access Toolbar */}
          <Nav>
            <Nav.Link title="Settings">
              <span className="fs-5">⚙️</span>
            </Nav.Link>
            <Nav.Link title="Search">
              <span className="fs-5">🔍</span>
            </Nav.Link>
            <Nav.Link title="Charts">
              <span className="fs-5">📊</span>
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default RibbonMenu;
