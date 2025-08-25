// frontend/src/modules/viewer/Chromatogram.tsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import apiClient from "../../api/client";

interface ChromatogramProps {
  projectId?: string;
  sampleId?: string;
  peakId?: string;  // ADD this prop to fix the error
}

/**
 * Chromatogram Viewer
 * Displays intensity vs retention time (RT)
 * Replicates the WPF/OxyPlot chromatogram from MSDIAL
 */
const Chromatogram: React.FC<ChromatogramProps> = ({ 
  projectId, 
  sampleId, 
  peakId  // ADD this to destructuring
}) => {
  const [rt, setRt] = useState<number[]>([]);
  const [intensity, setIntensity] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchChromatogram = async () => {
      try {
        setLoading(true);
        
        let endpoint: string;
        // If peakId is provided, fetch chromatogram for that peak
        if (peakId) {
          endpoint = `/analysis/chromatogram/peak/${peakId}`;
        } else if (projectId && sampleId) {
          endpoint = `/analysis/${projectId}/chromatogram/${sampleId}`;
        } else {
          console.error("Either peakId or (projectId + sampleId) must be provided");
          setLoading(false);
          return;
        }

        const data = await apiClient.get<{
          rt: number[];
          intensity: number[];
        }>(endpoint);

        setRt(data.rt);
        setIntensity(data.intensity);
      } catch (err) {
        console.error("Failed to fetch chromatogram", err);
      } finally {
        setLoading(false);
      }
    };

    // Only fetch if we have the required props
    if (peakId || (projectId && sampleId)) {
      fetchChromatogram();
    }
  }, [projectId, sampleId, peakId]); // ADD peakId to dependency array

  if (loading) {
    return <div>Loading chromatogram...</div>;
  }

  return (
    <div className="chromatogram-viewer">
      <Plot
        data={[
          {
            x: rt,
            y: intensity,
            type: "scatter",
            mode: "lines",
            line: { color: "#007bff", width: 2 },
            name: "TIC (Total Ion Chromatogram)",
          },
        ]}
        layout={{
          title: {
            text: "Chromatogram",
            font: { size: 16 }
          },
          xaxis: { 
            title: { text: "Retention Time (min)" }
          },
          yaxis: { 
            title: { text: "Intensity" }
          },
          margin: { l: 60, r: 30, t: 40, b: 50 },
          autosize: true,
        }}
        useResizeHandler={true}
        style={{ width: "100%", height: "500px" }}
        config={{ responsive: true, displaylogo: false }}
      />
    </div>
  );
};

export default Chromatogram;