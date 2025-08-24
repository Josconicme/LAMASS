// frontend/src/modules/viewer/Spectrum.tsx
import React from "react";
import Plot from "react-plotly.js";

export interface SpectrumPeak {
  mz: number;     // mass-to-charge ratio
  intensity: number; // peak height
  annotation?: string; // optional peak label
}

interface SpectrumProps {
  data: SpectrumPeak[];
  title?: string;
  width?: number | string;
  height?: number | string;
}

/**
 * Spectrum Viewer
 * Replicates the MS/MS spectrum display from MSDIAL desktop (OxyPlot → Plotly.js)
 */
const Spectrum: React.FC<SpectrumProps> = ({
  data,
  title = "MS/MS Spectrum",
  width = "100%",
  height = 500,
}) => {
  if (!data || data.length === 0) {
    return <div className="text-muted">No spectrum data available</div>;
  }

  // Convert to plotly trace
  const trace = {
    x: data.map((peak) => peak.mz),
    y: data.map((peak) => peak.intensity),
    type: "bar" as const,
    marker: { color: "rgba(0,123,255,0.8)" },
    hoverinfo: "x+y+text",
    text: data.map((peak) => peak.annotation || ""),
  };

  const layout = {
    title: { text: title, font: { size: 18 } },
    xaxis: {
      title: "m/z",
      showgrid: true,
      zeroline: false,
    },
    yaxis: {
      title: "Intensity",
      showgrid: true,
      zeroline: false,
    },
    bargap: 0,
    margin: { l: 60, r: 20, t: 40, b: 60 },
    width,
    height,
  };

  return (
    <Plot
      data={[trace]}
      layout={layout}
      config={{
        responsive: true,
        displayModeBar: true,
        modeBarButtonsToRemove: ["lasso2d", "select2d"],
      }}
      style={{ width: "100%", height: "100%" }}
    />
  );
};

export default Spectrum;
