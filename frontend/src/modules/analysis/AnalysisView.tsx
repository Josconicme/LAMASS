// frontend/src/modules/analysis/AnalysisView.tsx
import React from "react";
import { Tabs, Tab } from "react-bootstrap";

import DimsMainView from "./DimsMainView";
import LcmsMainView from "./LcmsMainView";
import ImmsMainView from "./ImmsMainView";
import LcimmsMainView from "./LcimmsMainView";
import GcmsMainView from "./GcmsMainView";
import ImagingMainView from "./ImagingMainView";

interface AnalysisViewProps {
  analysisType: string; // e.g. "lcms", "gcms", "dims"
}

/**
 * AnalysisView replicates the main analysis window of MSDIAL
 * Each analysis type opens in its own tab.
 */
const AnalysisView: React.FC<AnalysisViewProps> = ({ analysisType }) => {
  return (
    <div className="analysis-view p-3">
      <Tabs
        defaultActiveKey={analysisType}
        id="analysis-tabs"
        className="mb-3"
        justify
      >
        {/* LCMS */}
        <Tab eventKey="lcms" title="LC-MS">
          <LcmsMainView />
        </Tab>

        {/* GCMS */}
        <Tab eventKey="gcms" title="GC-MS">
          <GcmsMainView />
        </Tab>

        {/* DIMS */}
        <Tab eventKey="dims" title="DIMS">
          <DimsMainView />
        </Tab>

        {/* IMMS */}
        <Tab eventKey="imms" title="IM-MS">
          <ImmsMainView />
        </Tab>

        {/* LCIMMS */}
        <Tab eventKey="lcimms" title="LC-IM-MS">
          <LcimmsMainView />
        </Tab>

        {/* Imaging */}
        <Tab eventKey="imaging" title="Imaging">
          <ImagingMainView />
        </Tab>
      </Tabs>
    </div>
  );
};

export default AnalysisView;
