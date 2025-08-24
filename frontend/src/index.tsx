// frontend/src/index.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";

// Global CSS imports
import "bootstrap/dist/css/bootstrap.min.css"; // Bootstrap core
import "./styles/main.css";                    // Custom app styles
import "./styles/bootstrap-overrides.css";    // Override Bootstrap defaults

// Render the app
const container = document.getElementById("root") as HTMLElement;
const root = ReactDOM.createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
