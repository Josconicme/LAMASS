import React from "react";
import { Navbar, Nav, Container } from "react-bootstrap";

interface HeaderProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  return (
    <Navbar
      expand="lg"
      className="msdial-header"
      style={{
        background: "linear-gradient(135deg, #007bff 0%, #0056b3 100%)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <Container fluid>
        {/* Brand logo + title */}
        <Navbar.Brand
          className="d-flex align-items-center text-white fw-bold"
          style={{ cursor: "pointer" }}
          onClick={() => setCurrentView("welcome")}
        >
          <img
            src="/msdial_icon.png"
            alt="MSDIAL Logo"
            width={32}
            height={32}
            className="me-2"
          />
          MS-DIAL
        </Navbar.Brand>

        {/* Hamburger for small screens */}
        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            {/* Ribbon-like menu items */}
            <Nav.Link
              className={`text-white ${currentView === "file" ? "fw-bold" : ""}`}
              onClick={() => setCurrentView("file")}
            >
              File
            </Nav.Link>

            <Nav.Link
              className={`text-white ${currentView === "edit" ? "fw-bold" : ""}`}
              onClick={() => setCurrentView("edit")}
            >
              Edit
            </Nav.Link>

            <Nav.Link
              className={`text-white ${currentView === "view" ? "fw-bold" : ""}`}
              onClick={() => setCurrentView("view")}
            >
              View
            </Nav.Link>

            <Nav.Link
              className={`text-white ${currentView === "analysis" ? "fw-bold" : ""}`}
              onClick={() => setCurrentView("analysis")}
            >
              Analysis
            </Nav.Link>

            <Nav.Link
              className={`text-white ${currentView === "tools" ? "fw-bold" : ""}`}
              onClick={() => setCurrentView("tools")}
            >
              Tools
            </Nav.Link>

            <Nav.Link
              className={`text-white ${currentView === "help" ? "fw-bold" : ""}`}
              onClick={() => setCurrentView("help")}
            >
              Help
            </Nav.Link>
          </Nav>

          {/* Quick Access Toolbar (icons only) */}
          <Nav>
            <Nav.Link className="text-white fs-5" title="Settings">
              ⚙️
            </Nav.Link>
            <Nav.Link className="text-white fs-5" title="Search">
              🔍
            </Nav.Link>
            <Nav.Link className="text-white fs-5" title="Charts">
              📊
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
