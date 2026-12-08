/**
 * Runtime Configuration for FloodGuard AI Frontend
 * ------------------------------------------------
 * Automatically points to local FastAPI backend during local development,
 * or uses a configured Render backend URL when hosted on GitHub Pages.
 */
(function () {
  const savedUrl = localStorage.getItem("floodguard_api_url");
  const savedDemo = localStorage.getItem("floodguard_force_demo") === "true";

  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:";

  // Update DEFAULT_RENDER_API_URL after deploying your backend to Render
  const DEFAULT_RENDER_API_URL = "https://floodguard-ai-api.onrender.com";

  window.APP_CONFIG = {
    API_BASE_URL: savedUrl || (isLocalHost ? "http://127.0.0.1:8000" : DEFAULT_RENDER_API_URL),
    FORCE_DEMO_MODE: savedDemo,
    REQUEST_TIMEOUT_MS: 4500,
  };
})();
