// frontend/src/app/App.tsx
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Container } from "react-bootstrap";

import MainWindow from "../components/layout/MainWindow";
import { AnalysisProvider } from "../context/AnalysisContext";

import WelcomeScreen from "../modules/core/WelcomeScreen";
import ProjectManager from "../modules/core/ProjectManager";
import AnalysisView from "../modules/analysis/AnalysisView";
import Preferences from "../modules/settings/Preferences";

import "../app/App.css";

/**
 * Root application component
 * Provides global context and sets up routes
 */
const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>("welcome");

  return (
    <AnalysisProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <Container fluid className="msdial-app p-0">
          <MainWindow currentView={currentView} setCurrentView={setCurrentView}>
            <Routes>
              {/* Landing page */}
              <Route 
                path="/" 
                element={<WelcomeScreen setCurrentView={setCurrentView} />} 
              />

              {/* Core modules */}
              <Route 
                path="/projects" 
                element={<ProjectManager setCurrentView={setCurrentView} />} 
              />

              {/* Analysis (LCMS, DIMS, GCMS, etc.) */}
              <Route 
                path="/analysis/*" 
                element={<AnalysisView analysisType={currentView} />} 
              />

              {/* Settings */}
              <Route path="/settings" element={<Preferences />} />

              {/* Redirect unknown routes → Welcome */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainWindow>
        </Container>
      </Router>
    </AnalysisProvider>
  );
};

export default App;