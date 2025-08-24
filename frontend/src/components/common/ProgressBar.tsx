// frontend/src/components/common/ProgressBar.tsx
import React from "react";
import { ProgressBar as RBProgressBar } from "react-bootstrap";

export interface TaskProgress {
  label: string;
  progress: number; // 0–100
  variant?: string; // bootstrap variant (e.g., "success", "info", "warning", "danger")
}

interface Props {
  tasks: TaskProgress[];
  compact?: boolean; // whether to render in compact mode (smaller bars)
}

const ProgressBar: React.FC<Props> = ({ tasks, compact = false }) => {
  return (
    <div className="msdial-progress d-flex flex-wrap align-items-center">
      {tasks.map((task, index) => (
        <div
          key={index}
          className="d-flex align-items-center me-3 mb-2"
          style={{ minWidth: compact ? "120px" : "160px" }}
        >
          <small className="me-2 text-muted">{task.label}</small>
          <RBProgressBar
            now={task.progress}
            variant={task.variant || "primary"}
            style={{
              width: compact ? "60px" : "100px",
              height: compact ? "8px" : "12px",
            }}
            animated
          />
        </div>
      ))}
    </div>
  );
};

export default ProgressBar;
