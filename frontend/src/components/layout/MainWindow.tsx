// frontend/src/components/layout/MainWindow.tsx
import React from "react";
import { Container } from "react-bootstrap";
import Header from "./Header";
import Footer from "./Footer";
import WelcomeScreen from "../../modules/core/WelcomeScreen";
import AnalysisView from "../../modules/analysis/AnalysisView";
import ProjectManager from "../../modules/core/ProjectManager";
import Preferences from "../../modules/settings/Preferences";

type MainWindowProps = {
  currentView: string;
  setCurrentView: (view: string) => void;
};

/**
 * MainWindow.tsx
 * Web replica of MSDIAL MainWindow.xaml
 * Holds header (Ribbon), main content, and footer
 */
const MainWindow: React.FC<MainWindowProps> = ({ currentView, setCurrentView }) => {
  // Render main content depending on currentView state
  const renderContent = () => {
    switch (currentView) {
      case "welcome":
        return <WelcomeScreen setCurrentView={setCurrentView} />;
      case "new-project":
      case "load-project":
        return <ProjectManager setCurrentView={setCurrentView} />;
      case "analysis":
      case "dims":
      case "lcms":
      case "gcms":
      case "imms":
      case "lcimms":
      case "imaging":
        return <AnalysisView analysisType={currentView} />;
      case "settings":
        return <Preferences />;
      default:
        return <WelcomeScreen setCurrentView={setCurrentView} />;
    }
  };

  return (
    <div className="msdial-main-window d-flex flex-column vh-100">
      {/* Ribbon Header */}
      <Header currentView={currentView} setCurrentView={setCurrentView} />

      {/* Main Content */}
      <Container fluid className="main-content flex-grow-1 p-3">
        {renderContent()}
      </Container>

      {/* Footer with task progress */}
      <Footer />
    </div>
  );
};

export default MainWindow;
