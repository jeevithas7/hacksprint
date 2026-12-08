/**
 * Chart.js Visualizations Manager
 */
(function () {
  const instances = {};

  function destroyIfExists(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  window.ChartsManager = {
    renderRiskDistribution(distribution) {
      const canvas = document.getElementById("riskDistributionChart");
      if (!canvas) return;
      destroyIfExists("riskDistribution");

      const labels = ["Severe Risk", "High Risk", "Moderate Risk", "Low Risk"];
      const values = labels.map((l) => distribution[l] || 0);

      instances.riskDistribution = new Chart(canvas, {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: ["#dc2626", "#ea580c", "#d97706", "#059669"],
              borderWidth: 2,
              borderColor: "#ffffff",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "62%",
          plugins: {
            legend: { position: "bottom", labels: { padding: 14, font: { size: 12 } } },
          },
        },
      });
    },

    renderTopPriorityChart(zones) {
      const canvas = document.getElementById("topPriorityChart");
      if (!canvas) return;
      destroyIfExists("topPriority");

      const top = zones.slice(0, 6);
      const labels = top.map((z) => (z.name.length > 24 ? z.name.slice(0, 24) + "..." : z.name));
      const scores = top.map((z) => z.impact_score);
      const colors = top.map((z) =>
        z.priority_tier === "Critical"
          ? "#dc2626"
          : z.priority_tier === "High"
            ? "#ea580c"
            : "#2563eb"
      );

      instances.topPriority = new Chart(canvas, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: "Composite Impact Score",
              data: scores,
              backgroundColor: colors,
              borderRadius: 6,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { min: 0, max: 100, grid: { color: "#e2e8f0" } },
            y: { grid: { display: false } },
          },
          plugins: { legend: { display: false } },
        },
      });
    },

    renderPredictionProbabilities(probabilities) {
      const canvas = document.getElementById("predictionProbChart");
      if (!canvas) return;
      destroyIfExists("predProb");

      const order = ["Low Risk", "Moderate Risk", "High Risk", "Severe Risk"];
      const vals = order.map((k) => Number(((probabilities[k] || 0) * 100).toFixed(1)));

      instances.predProb = new Chart(canvas, {
        type: "bar",
        data: {
          labels: order,
          datasets: [
            {
              label: "Probability (%)",
              data: vals,
              backgroundColor: ["#059669", "#d97706", "#ea580c", "#dc2626"],
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { min: 0, max: 100, ticks: { callback: (v) => v + "%" } },
          },
          plugins: { legend: { display: false } },
        },
      });
    },

    renderFeatureImportance(featureList) {
      const canvas = document.getElementById("featureImportanceChart");
      if (!canvas || !featureList) return;
      destroyIfExists("featImp");

      const labelMap = {
        water_level_m: "Water Level (m)",
        rainfall_intensity_mm_hr: "Rainfall Intensity",
        geo_vulnerability_score: "Geo Vulnerability",
        drainage_condition: "Drainage Condition",
        historical_7day_rainfall_mm: "7-Day Rainfall",
        soil_moisture_pct: "Soil Moisture (%)",
      };

      const labels = featureList.map((f) => labelMap[f.feature] || f.feature);
      const vals = featureList.map((f) => Number((f.importance * 100).toFixed(1)));

      instances.featImp = new Chart(canvas, {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              label: "Feature Weight (%)",
              data: vals,
              backgroundColor: "#1d4ed8",
              borderRadius: 5,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { min: 0, max: 50, ticks: { callback: (v) => v + "%" } },
          },
          plugins: { legend: { display: false } },
        },
      });
    },
  };
})();
