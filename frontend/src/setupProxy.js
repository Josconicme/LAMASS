// frontend/src/setupProxy.js
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: "http://localhost:8000", // FastAPI backend
      changeOrigin: true,
      secure: false,
      pathRewrite: {
        "^/api": "/api", // keep /api prefix
      },
      logLevel: "debug",
    })
  );

  // If you plan to use WebSockets for job progress or live spectrum updates
  app.use(
    "/ws",
    createProxyMiddleware({
      target: "ws://localhost:8000", // FastAPI websocket endpoint
      ws: true,
      changeOrigin: true,
      logLevel: "debug",
    })
  );
};
