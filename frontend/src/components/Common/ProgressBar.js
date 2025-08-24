// frontend/src/components/common/ProgressBar.js
import React from "react";
import { ProgressBar as RBProgressBar } from "react-bootstrap";

/**
 * Reusable ProgressBar component for MSDIAL Web App
 *
 * Props:
 * - label: string (optional text displayed beside the bar)
 * - now: number (current progress %)
 * - max: number (max progress, default 100)
 * - variant: string (Bootstrap variant: "primary", "success", "warning", etc.)
 * - striped: boolean (striped style)
 * - animated: boolean (animated style)
 * - small: boolean (compact size, used in footer)
 */
const ProgressBar = ({
  label,
  now,
  max = 100,
  variant = "primary",
  striped = false,
  animated = false,
  small = false,
}) => {
  return (
    <div
      className={`d-flex align-items-center ${
        small ? "progress-bar-sm" : "progress-bar-lg"
      }`}
      style={{ minWidth: small ? "120px" : "200px" }}
    >
      {label && (
        <small className="me-2" style={{ width: "80px", textAlign: "right" }}>
          {label}
        </small>
      )}
      <RBProgressBar
        now={now}
        max={max}
        striped={striped}
        animated={animated}
        variant={variant}
        style={{ flex: 1, height: small ? "10px" : "20px" }}
      />
      <small className="ms-2">{Math.round((now / max) * 100)}%</small>
    </div>
  );
};

export default ProgressBar;
