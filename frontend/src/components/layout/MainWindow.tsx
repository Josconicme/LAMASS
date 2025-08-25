// frontend/src/components/layout/MainWindow.tsx
import React from "react";
import { Container } from "react-bootstrap";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import WelcomeScreen from "../../modules/core/WelcomeScreen";
import AnalysisView from "../../modules/analysis/AnalysisView";
import ProjectManager from "../../modules/core/ProjectManager";
import Preferences from "../../modules/settings/Preferences";

export interface MainWindowProps {
  currentView?: string;
  setCurrentView?: (view: string) => void;
  children?: React.ReactNode;
}

/**
 * MainWindow.tsx
 * Web replica of MSDIAL MainWindow.xaml
 * Holds header (Ribbon), main content, and footer
 * Can work in two modes:
 * 1. With routing (using Outlet for nested routes)
 * 2. With state-based rendering (using currentView prop)
 */
const MainWindow: React.FC<MainWindowProps> = ({ 
  currentView, 
  setCurrentView, 
  children 
}) => {
  // Create a default handler for when setCurrentView is undefined
  const defaultSetCurrentView = (view: string) => {
    console.warn(`setCurrentView called with "${view}" but no handler provided`);
  };

  // Use the provided handler or fallback to default
  const handleSetCurrentView = setCurrentView || defaultSetCurrentView;

  // Render main content depending on currentView state (legacy mode)
  const renderContent = () => {
    if (!currentView) {
      return <WelcomeScreen setCurrentView={handleSetCurrentView} />;
    }

    switch (currentView) {
      case "welcome":
        return <WelcomeScreen setCurrentView={handleSetCurrentView} />;
      case "new-project":
      case "load-project":
        return <ProjectManager setCurrentView={handleSetCurrentView} />;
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
        return <WelcomeScreen setCurrentView={handleSetCurrentView} />;
    }
  };

  return (
    <div className="msdial-main-window d-flex flex-column vh-100">
      {/* Ribbon Header */}
      <Header 
        currentView={currentView || "welcome"} 
        setCurrentView={handleSetCurrentView} 
      />

      {/* Main Content */}
      <Container fluid className="main-content flex-grow-1 p-3">
        {/* If children are provided (routing mode), render them */}
        {children && children}
        
        {/* If using Outlet for nested routing */}
        {!children && !currentView && <Outlet />}
        
        {/* If using state-based rendering (legacy mode) */}
        {!children && currentView && renderContent()}
      </Container>

      {/* Footer with task progress */}
      <Footer />
    </div>
  );
};

export default MainWindow;