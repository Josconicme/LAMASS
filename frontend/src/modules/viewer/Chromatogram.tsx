// frontend/src/modules/viewer/Chromatogram.tsx
import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import apiClient from "../../api/client";

interface ChromatogramProps {
  projectId: string;
  sampleId: string;
}

/**
 * Chromatogram Viewer
 * Displays intensity vs retention time (RT)
 * Replicates the WPF/OxyPlot chromatogram from MSDIAL
 */
const Chromatogram: React.FC<ChromatogramProps> = ({ projectId, sampleId }) => {
  const [rt, setRt] = useState<number[]>([]);
  const [intensity, setIntensity] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchChromatogram = async () => {
      try {
        setLoading(true);
        const data = await apiClient.get<{
          rt: number[];
          intensity: number[];
        }>(`/analysis/${projectId}/chromatogram/${sampleId}`);

        setRt(data.rt);
        setIntensity(data.intensity);
      } catch (err) {
        console.error("Failed to fetch chromatogram", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChromatogram();
  }, [projectId, sampleId]);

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
          title: "Chromatogram",
          xaxis: { title: "Retention Time (min)" },
          yaxis: { title: "Intensity" },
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
