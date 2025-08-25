// frontend/src/modules/viewer/Spectrum.tsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import apiClient from "../../api/client";

export interface SpectrumPeak {
  mz: number;
  intensity: number;
  annotation?: string;
}

interface SpectrumProps {
  data?: SpectrumPeak[];  // Make optional
  peakId?: string;        // ADD this prop to fix the error
  title?: string;
  width?: number | string;
  height?: number | string;
}

/**
 * Spectrum Viewer
 * Replicates the MS/MS spectrum display from MSDIAL desktop (OxyPlot → Plotly.js)
 */
const Spectrum: React.FC<SpectrumProps> = ({
  data: initialData,  // Rename to avoid conflict
  peakId,             // ADD this prop
  title = "MS/MS Spectrum",
  width = "100%",
  height = 500,
}) => {
  const [data, setData] = useState<SpectrumPeak[]>(initialData || []);
  const [loading, setLoading] = useState<boolean>(false);

  // Fetch spectrum data when peakId changes
  useEffect(() => {
    if (peakId) {
      const fetchSpectrumData = async () => {
        try {
          setLoading(true);
          const spectrumData = await apiClient.get<SpectrumPeak[]>(
            `/analysis/spectrum/peak/${peakId}`
          );
          setData(spectrumData);
        } catch (err) {
          console.error("Failed to fetch spectrum data", err);
          setData([]); // Set empty data on error
        } finally {
          setLoading(false);
        }
      };

      fetchSpectrumData();
    } else if (initialData) {
      setData(initialData);
    }
  }, [peakId, initialData]);

  if (loading) {
    return <div className="text-muted">Loading spectrum...</div>;
  }

  if (!data || data.length === 0) {
    return <div className="text-muted">No spectrum data available</div>;
  }

  // Convert to plotly trace
  const trace = {
    x: data.map((peak) => peak.mz),
    y: data.map((peak) => peak.intensity),
    type: "bar" as const,
    marker: { color: "rgba(0,123,255,0.8)" },
    hoverinfo: "x+y+text" as const,  // FIX: Add 'as const' for type safety
    text: data.map((peak) => peak.annotation || ""),
  };

  const layout = {
    title: { 
      text: title, 
      font: { size: 18 } 
    },
    xaxis: {
      title: { text: "m/z" },  // FIX: Wrap in object
      showgrid: true,
      zeroline: false,
    },
    yaxis: {
      title: { text: "Intensity" },  // FIX: Wrap in object
      showgrid: true,
      zeroline: false,
    },
    bargap: 0,
    margin: { l: 60, r: 20, t: 40, b: 60 },
    width: typeof width === "string" ? undefined : width,
    height: typeof height === "string" ? undefined : height,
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