// frontend/src/components/layout/MainWindow.js
import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import WelcomeScreen from "../../modules/core/WelcomeScreen";
import AnalysisView from "../../modules/analysis/AnalysisView";

/**
 * Main window layout for MSDIAL Web App
 * Equivalent to MainWindow.xaml in WPF
 */
const MainWindow = ({ currentView, setCurrentView }) => {
  const renderContent = () => {
    switch (currentView) {
      case "welcome":
        return <WelcomeScreen setCurrentView={setCurrentView} />;

      case "dims":
      case "lcms":
      case "gcms":
      case "imms":
      case "lcimms":
      case "imaging":
        return <AnalysisView analysisType={currentView} />;

      case "new-project":
        return <div className="p-4">📁 New Project (to be implemented)</div>;

      case "load-project":
        return <div className="p-4">📂 Load Project (to be implemented)</div>;

      case "settings":
        return <div className="p-4">⚙️ Settings (to be implemented)</div>;

      default:
        return <div className="p-4">⚠️ Unknown view: {currentView}</div>;
    }
  };

  return (
    <div className="msdial-main-window d-flex flex-column h-100">
      {/* Top Header / Ribbon Menu */}
      <Header currentView={currentView} setCurrentView={setCurrentView} />

      {/* Main Content Area */}
      <div className="main-content flex-grow-1 overflow-auto">
        {renderContent()}
      </div>

      {/* Footer (status + progress) */}
      <Footer />
    </div>
  );
};

export default MainWindow;
