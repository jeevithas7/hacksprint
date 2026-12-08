/**
 * API Client with Seamless Demo Mode Fallback
 * -------------------------------------------
 * Communicates with FastAPI backend when reachable, and automatically switches
 * to DemoEngine if the backend is offline, timed out, or forced to Demo Mode.
 */
(function () {
  let isLiveBackend = false;

  async function request(path, options = {}) {
    if (window.APP_CONFIG.FORCE_DEMO_MODE) {
      throw new Error("FORCE_DEMO");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), window.APP_CONFIG.REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      });
      clearTimeout(timer);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      isLiveBackend = true;
      return await response.json();
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  window.ApiClient = {
    isLive: () => isLiveBackend && !window.APP_CONFIG.FORCE_DEMO_MODE,

    async checkHealth() {
      if (window.APP_CONFIG.FORCE_DEMO_MODE) {
        isLiveBackend = false;
        return false;
      }
      try {
        const res = await request("/api/health");
        isLiveBackend = res && res.status === "ok";
        return isLiveBackend;
      } catch {
        isLiveBackend = false;
        return false;
      }
    },

    async getDashboard() {
      try {
        return await request("/api/dashboard");
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.getDashboard();
      }
    },

    async getZones(riskLevel = "All", roadAccess = "All") {
      try {
        const params = new URLSearchParams();
        if (riskLevel && riskLevel !== "All") params.set("risk_level", riskLevel);
        if (roadAccess && roadAccess !== "All") params.set("road_accessibility", roadAccess);
        const query = params.toString() ? `?${params.toString()}` : "";
        return await request(`/api/zones${query}`);
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.getZones(riskLevel, roadAccess);
      }
    },

    async predict(payload) {
      try {
        return await request("/api/predict", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.predict(payload);
      }
    },

    async getAlerts(status = "All") {
      try {
        const query = status && status !== "All" ? `?status=${encodeURIComponent(status)}` : "";
        return await request(`/api/alerts${query}`);
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.getAlerts(status);
      }
    },

    async acknowledgeAlert(alertId) {
      try {
        return await request(`/api/alerts/${alertId}/acknowledge`, { method: "POST" });
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.acknowledgeAlert(alertId);
      }
    },

    async getModelMetrics() {
      try {
        return await request("/api/model/metrics");
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.getModelMetrics();
      }
    },

    async resetDemo() {
      try {
        return await request("/api/demo/reset", { method: "POST" });
      } catch {
        isLiveBackend = false;
        return window.DemoEngine.reset();
      }
    },

    getPdfUrl() {
      return `${window.APP_CONFIG.API_BASE_URL}/api/reports/pdf`;
    },
  };
})();
