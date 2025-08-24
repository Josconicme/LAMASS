// frontend/src/app/routes.tsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Layout
import MainWindow from "../components/layout/MainWindow";

// Core Views
import WelcomeScreen from "../modules/core/WelcomeScreen";
import ProjectManager from "../modules/core/ProjectManager";
import RecentProjects from "../modules/core/RecentProjects";

// Analysis Views
import AnalysisView from "../modules/analysis/AnalysisView";
import DimsMainView from "../modules/analysis/DimsMainView";
import LcmsMainView from "../modules/analysis/LcmsMainView";
import ImmsMainView from "../modules/analysis/ImmsMainView";
import LcimmsMainView from "../modules/analysis/LcimmsMainView";
import GcmsMainView from "../modules/analysis/GcmsMainView";
import ImagingMainView from "../modules/analysis/ImagingMainView";

// Processing
import AlignmentOptions from "../modules/processing/AlignmentOptions";
import PeakDetection from "../modules/processing/PeakDetection";
import Normalization from "../modules/processing/Normalization";

// Search
import SearchPanel from "../modules/search/SearchPanel";
import IdentificationResults from "../modules/search/IdentificationResults";

// Viewers
import Spectrum from "../modules/viewer/Spectrum";
import Chromatogram from "../modules/viewer/Chromatogram";
import ImagingViewer from "../modules/viewer/ImagingViewer";

// Settings
import Preferences from "../modules/settings/Preferences";

/**
 * Application routes
 * Mirrors the navigation structure of the MSDIAL desktop app.
 */
const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Default route → Welcome */}
        <Route path="/" element={<Navigate to="/welcome" replace />} />

        {/* Wrap all pages inside MainWindow layout */}
        <Route element={<MainWindow />}>
          {/* Core */}
          <Route path="/welcome" element={<WelcomeScreen />} />
          <Route path="/projects" element={<ProjectManager />} />
          <Route path="/recent-projects" element={<RecentProjects />} />

          {/* Analysis */}
          <Route path="/analysis" element={<AnalysisView />} />
          <Route path="/analysis/dims" element={<DimsMainView />} />
          <Route path="/analysis/lcms" element={<LcmsMainView />} />
          <Route path="/analysis/imms" element={<ImmsMainView />} />
          <Route path="/analysis/lcimms" element={<LcimmsMainView />} />
          <Route path="/analysis/gcms" element={<GcmsMainView />} />
          <Route path="/analysis/imaging" element={<ImagingMainView />} />

          {/* Processing */}
          <Route path="/processing/alignment" element={<AlignmentOptions />} />
          <Route path="/processing/peaks" element={<PeakDetection />} />
          <Route path="/processing/normalization" element={<Normalization />} />

          {/* Search */}
          <Route path="/search" element={<SearchPanel />} />
          <Route path="/search/results" element={<IdentificationResults />} />

          {/* Viewers */}
          <Route path="/viewer/spectrum" element={<Spectrum />} />
          <Route path="/viewer/chromatogram" element={<Chromatogram />} />
          <Route path="/viewer/imaging" element={<ImagingViewer />} />

          {/* Settings */}
          <Route path="/settings" element={<Preferences />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default AppRoutes;
