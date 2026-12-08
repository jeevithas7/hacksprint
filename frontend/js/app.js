/**
 * FloodGuard AI Main Application Controller
 */
(function () {
  const VIEW_TITLES = {
    dashboard: "Command Dashboard",
    prediction: "Flood Risk Prediction (AI)",
    prioritization: "Impact Assessment & Priority Ranking",
    map: "Interactive Flood Risk Map",
    response: "Emergency Response Recommendations",
    reports: "Alerts & Situational PDF Reports",
  };

  let allZones = [];
  let allAlerts = [];

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 3400);
  }

  function riskBadgeClass(risk) {
    if (risk === "Severe Risk") return "badge-severe";
    if (risk === "High Risk") return "badge-high";
    if (risk === "Moderate Risk") return "badge-moderate";
    return "badge-low";
  }

  function tierBadgeClass(tier) {
    if (tier === "Critical") return "tier-critical";
    if (tier === "High") return "tier-high";
    if (tier === "Elevated") return "tier-elevated";
    return "tier-monitor";
  }

  function switchView(viewName) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });
    document.getElementById("pageTitle").textContent = VIEW_TITLES[viewName] || "FloodGuard AI";

    // Close mobile sidebar if open
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");

    if (viewName === "map") {
      window.FloodMapManager.refreshSize();
    }
    if (window.location.hash !== `#${viewName}`) {
      history.replaceState(null, "", `#${viewName}`);
    }
  }

  function updateConnectionPill(isLive) {
    const pill = document.getElementById("connectionStatus");
    const txt = document.getElementById("connectionStatusText");
    pill.classList.remove("status-checking", "status-live", "status-demo");
    if (isLive) {
      pill.classList.add("status-live");
      txt.textContent = "Live Backend (FastAPI + ML)";
    } else {
      pill.classList.add("status-demo");
      txt.textContent = "Demo Mode (Offline Fallback)";
    }
  }

  function renderScenarioSpotlight(zones) {
    const wrap = document.getElementById("scenarioComparisonGrid");
    const zoneA = zones.find((z) => z.zone_code === "ZONE-A");
    const zoneB = zones.find((z) => z.zone_code === "ZONE-B");
    if (!zoneA || !zoneB) {
      wrap.innerHTML = `<p class="muted-text">Reset scenario data to inspect Zone A vs Zone B comparison.</p>`;
      return;
    }

    const buildCard = (z, highlight) => `
      <div class="scenario-box ${highlight ? "priority-high" : ""}">
        <div class="scenario-box-top">
          <strong>${z.name}</strong>
          <span class="badge ${tierBadgeClass(z.priority_tier)}">Priority #${z.priority_rank} (${z.priority_tier})</span>
        </div>
        <div>
          <span class="badge ${riskBadgeClass(z.risk_level)}">${z.risk_level}</span>
          <span class="tag tag-sample">${z.data_type}</span>
        </div>
        <div class="scenario-metrics">
          <div><small>Population</small><strong>${z.population_at_risk.toLocaleString()}</strong></div>
          <div><small>Road Status</small><strong>${z.road_accessibility}</strong></div>
          <div><small>Impact Score</small><strong>${z.impact_score} / 100</strong></div>
        </div>
      </div>
    `;
    wrap.innerHTML = buildCard(zoneA, true) + buildCard(zoneB, false);
  }

  function renderAlertCard(alert) {
    const isAck = alert.status === "Acknowledged";
    return `
      <div class="alert-item ${alert.severity} ${isAck ? "Acknowledged" : ""}">
        <div>
          <div class="alert-title">[${alert.severity}] ${alert.title}</div>
          <div class="alert-msg">${alert.message}</div>
          <div class="alert-meta">Source: ${alert.data_type} &bull; Status: <strong>${alert.status}</strong></div>
        </div>
        ${
          isAck
            ? `<span class="card-tag">Acknowledged</span>`
            : `<button class="btn btn-secondary btn-xs btn-ack-alert" data-alert-id="${alert.id}">Acknowledge</button>`
        }
      </div>
    `;
  }

  function renderDashboard(dashData, zones) {
    const s = dashData.summary;
    document.getElementById("kpiTotalAreas").textContent = s.total_monitored_areas;
    document.getElementById("kpiHighRiskAreas").textContent = s.high_risk_areas;
    document.getElementById("kpiSevereSub").textContent = `${s.severe_risk_areas} Severe Risk zone(s) active`;
    document.getElementById("kpiPopAffected").textContent = s.population_affected.toLocaleString();
    document.getElementById("kpiVulnSub").textContent = `${s.vulnerable_population_affected.toLocaleString()} vulnerable residents`;
    document.getElementById("kpiImmediateAreas").textContent = s.immediate_assistance_areas;
    document.getElementById("navAlertBadge").textContent = s.active_alerts_count;
    if (s.data_transparency) {
      document.getElementById("transparencyText").textContent = s.data_transparency;
    }

    renderScenarioSpotlight(zones);
    window.ChartsManager.renderRiskDistribution(s.risk_distribution);
    window.ChartsManager.renderTopPriorityChart(zones);

    const alertsBox = document.getElementById("dashboardAlertsList");
    alertsBox.innerHTML = dashData.recent_alerts.length
      ? dashData.recent_alerts.map(renderAlertCard).join("")
      : `<p class="muted-text">No active alerts.</p>`;

    const miniTable = document.getElementById("dashboardPriorityTable");
    miniTable.innerHTML = `
      <table class="data-table">
        <thead>
          <tr><th>Rank</th><th>Zone</th><th>Risk</th><th>Impact</th><th>Roads</th></tr>
        </thead>
        <tbody>
          ${zones
            .slice(0, 5)
            .map(
              (z) => `
            <tr>
              <td><span class="rank-pill ${z.priority_rank <= 3 ? "top" : ""}">#${z.priority_rank}</span></td>
              <td><strong>${z.name}</strong><br/><small class="muted-text">${z.population_at_risk.toLocaleString()} pop.</small></td>
              <td><span class="badge ${riskBadgeClass(z.risk_level)}">${z.risk_level}</span></td>
              <td><strong>${z.impact_score}</strong>/100</td>
              <td>${z.road_accessibility}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  function renderPriorityTable(zones) {
    const body = document.getElementById("priorityTableBody");
    if (!zones.length) {
      body.innerHTML = `<tr><td colspan="9" class="muted-text">No zones match the selected filter criteria.</td></tr>`;
      return;
    }
    body.innerHTML = zones
      .map(
        (z) => `
      <tr>
        <td><span class="rank-pill ${z.priority_rank <= 3 ? "top" : ""}">#${z.priority_rank}</span></td>
        <td>
          <strong>${z.name}</strong>
          <div class="muted-text" style="font-size:0.75rem;">${z.district} &bull; <span class="tag tag-sample">${z.data_type}</span></div>
        </td>
        <td><span class="badge ${riskBadgeClass(z.risk_level)}">${z.risk_level}</span></td>
        <td><strong>${z.impact_score}</strong> / 100</td>
        <td>
          <strong>${z.population_at_risk.toLocaleString()}</strong>
          <div class="muted-text" style="font-size:0.75rem;">${z.vulnerable_population.toLocaleString()} vulnerable</div>
        </td>
        <td><strong>${z.road_accessibility}</strong></td>
        <td>${z.hospitals_count} Hosp / ${z.schools_count} Sch</td>
        <td><span class="badge ${tierBadgeClass(z.priority_tier)}">${z.priority_tier}</span></td>
        <td>
          <button class="btn btn-secondary btn-xs btn-locate-zone" data-zone-code="${z.zone_code}">Map</button>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function renderMapInspector(zone) {
    const box = document.getElementById("mapInspectorBody");
    if (!zone) return;
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <span class="badge ${riskBadgeClass(zone.risk_level)}">${zone.risk_level}</span>
        <span class="badge ${tierBadgeClass(zone.priority_tier)}">Priority #${zone.priority_rank}</span>
      </div>
      <h4 style="color:#0c2340;margin-bottom:4px;">${zone.name}</h4>
      <p class="muted-text" style="margin-bottom:12px;">${zone.district} &bull; ${zone.data_type}</p>

      <div class="pred-summary-box" style="grid-template-columns:repeat(2,1fr);">
        <div class="pred-stat"><small>Impact Score</small><strong>${zone.impact_score} / 100</strong></div>
        <div class="pred-stat"><small>Road Access</small><strong>${zone.road_accessibility}</strong></div>
        <div class="pred-stat"><small>Population at Risk</small><strong>${zone.population_at_risk.toLocaleString()}</strong></div>
        <div class="pred-stat"><small>Vulnerable Pop.</small><strong>${zone.vulnerable_population.toLocaleString()}</strong></div>
        <div class="pred-stat"><small>Rainfall / Water</small><strong>${zone.rainfall_intensity_mm_hr} mm/h &bull; ${zone.water_level_m} m</strong></div>
        <div class="pred-stat"><small>Hospitals / Schools</small><strong>${zone.hospitals_count} / ${zone.schools_count}</strong></div>
      </div>

      <p style="font-size:0.82rem;margin:10px 0;"><strong>Critical Infra:</strong> ${zone.critical_infrastructure}</p>
      <p style="font-size:0.82rem;margin-bottom:12px;"><strong>Alt Route:</strong> ${zone.alternative_route}</p>

      <div class="rec-list">
        ${(zone.recommendations || [])
          .slice(0, 3)
          .map(
            (r) => `
          <div class="rec-item ${r.urgency === "Immediate" ? "immediate" : ""}">
            <strong>${r.category} (${r.urgency}):</strong> ${r.action}
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  function renderRecommendationsView(zones) {
    const container = document.getElementById("recommendationsContainer");
    const priorityZones = zones.slice(0, 8);
    container.innerHTML = priorityZones
      .map(
        (z) => `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>#${z.priority_rank} &mdash; ${z.name}</h3>
            <p class="card-subtitle">${z.district} &bull; Alt Corridor: ${z.alternative_route}</p>
          </div>
          <span class="badge ${tierBadgeClass(z.priority_tier)}">${z.priority_tier} (${z.impact_score}/100)</span>
        </div>
        <div class="rec-card-meta">
          <span class="badge ${riskBadgeClass(z.risk_level)}">${z.risk_level}</span>
          <span>👥 ${z.population_at_risk.toLocaleString()} at risk (${z.vulnerable_population.toLocaleString()} vulnerable)</span>
          <span>🛣️ Roads: <strong>${z.road_accessibility}</strong></span>
          <span>🏥 ${z.hospitals_count} Hosp / 🏫 ${z.schools_count} Sch</span>
        </div>
        <div class="rec-list">
          ${(z.recommendations || [])
            .map(
              (r) => `
            <div class="rec-item ${r.urgency === "Immediate" ? "immediate" : ""}">
              <strong>[${r.urgency}] ${r.category}:</strong> ${r.action}
            </div>`
            )
            .join("")}
        </div>
      </div>
    `
      )
      .join("");
  }

  function renderAlertsView(alerts) {
    const activeCount = alerts.filter((a) => a.status === "Active").length;
    const criticalCount = alerts.filter((a) => a.severity === "Critical" && a.status === "Active").length;
    const ackCount = alerts.filter((a) => a.status === "Acknowledged").length;

    document.getElementById("alertsSummaryStats").innerHTML = `
      <div class="pred-stat"><small>Active Alerts</small><strong class="text-danger">${activeCount}</strong></div>
      <div class="pred-stat"><small>Critical Unack.</small><strong>${criticalCount}</strong></div>
      <div class="pred-stat"><small>Acknowledged</small><strong>${ackCount}</strong></div>
    `;

    const listEl = document.getElementById("fullAlertsList");
    listEl.innerHTML = alerts.length
      ? alerts.map(renderAlertCard).join("")
      : `<p class="muted-text">No alerts found for this filter.</p>`;
  }

  function renderModelMetrics(metrics) {
    if (!metrics) return;
    const grid = document.getElementById("modelMetricsGrid");
    const acc = ((metrics.accuracy || 0) * 100).toFixed(1);
    const prec = ((metrics.precision_macro || 0) * 100).toFixed(1);
    const rec = ((metrics.recall_macro || 0) * 100).toFixed(1);
    const f1 = ((metrics.f1_macro || 0) * 100).toFixed(1);
    grid.innerHTML = `
      <div class="pred-stat"><small>Accuracy</small><strong>${acc}%</strong></div>
      <div class="pred-stat"><small>Precision</small><strong>${prec}%</strong></div>
      <div class="pred-stat"><small>Recall</small><strong>${rec}%</strong></div>
      <div class="pred-stat"><small>Macro F1</small><strong>${f1}%</strong></div>
    `;
    window.ChartsManager.renderFeatureImportance(metrics.feature_importance || []);
  }

  function populateZoneSelect(zones) {
    const select = document.getElementById("predZoneSelect");
    const current = select.value;
    select.innerHTML = `<option value="">-- Custom / New Zone Assessment --</option>`;
    zones.forEach((z) => {
      const opt = document.createElement("option");
      opt.value = z.zone_code;
      opt.textContent = `${z.name} (${z.risk_level})`;
      select.appendChild(opt);
    });
    if (current) select.value = current;
  }

  async function refreshAllData() {
    await window.ApiClient.checkHealth();
    const [dashData, zonesRes, alertsRes, metrics] = await Promise.all([
      window.ApiClient.getDashboard(),
      window.ApiClient.getZones(),
      window.ApiClient.getAlerts(document.getElementById("alertStatusFilter").value),
      window.ApiClient.getModelMetrics(),
    ]);

    updateConnectionPill(window.ApiClient.isLive());

    allZones = zonesRes.zones || [];
    allAlerts = alertsRes.alerts || [];

    renderDashboard(dashData, allZones);
    applyPriorityTableFilters();
    window.FloodMapManager.updateZones(allZones);
    if (allZones.length) renderMapInspector(allZones[0]);
    renderRecommendationsView(allZones);
    renderAlertsView(allAlerts);
    renderModelMetrics(metrics);
    populateZoneSelect(allZones);
  }

  function applyPriorityTableFilters() {
    const risk = document.getElementById("filterRiskLevel").value;
    const road = document.getElementById("filterRoadStatus").value;
    const filtered = allZones.filter((z) => {
      if (risk !== "All" && z.risk_level !== risk) return false;
      if (road !== "All" && z.road_accessibility !== road) return false;
      return true;
    });
    renderPriorityTable(filtered);
  }

  function fillPredictionForm(vals) {
    document.getElementById("predZoneName").value = vals.name;
    document.getElementById("predRainfall").value = vals.rainfall_intensity_mm_hr;
    document.getElementById("predWaterLevel").value = vals.water_level_m;
    document.getElementById("predHistRainfall").value = vals.historical_7day_rainfall_mm;
    document.getElementById("predGeoVuln").value = vals.geo_vulnerability_score;
    document.getElementById("predDrainage").value = vals.drainage_condition;
    document.getElementById("predSoilMoisture").value = vals.soil_moisture_pct;
    document.getElementById("predPopulation").value = vals.population_at_risk;
    document.getElementById("predVulnerable").value = vals.vulnerable_population;
    document.getElementById("predRoadAccess").value = vals.road_accessibility;
    document.getElementById("predHospitals").value = vals.hospitals_count;
    document.getElementById("predSchools").value = vals.schools_count;
    document.getElementById("predInfraCrit").value = vals.infrastructure_criticality;
  }

  function handlePdfDownload() {
    if (window.ApiClient.isLive()) {
      window.open(window.ApiClient.getPdfUrl(), "_blank");
      showToast("Downloading PDF report from backend...");
      return;
    }

    // Printable HTML PDF report fallback for Demo Mode
    const win = window.open("", "_blank");
    if (!win) {
      showToast("Allow pop-ups to print/save PDF report in Demo Mode.");
      return;
    }
    const rows = allZones
      .map(
        (z) => `
      <tr>
        <td>#${z.priority_rank}</td>
        <td>${z.name}</td>
        <td>${z.risk_level}</td>
        <td>${z.impact_score}/100</td>
        <td>${z.population_at_risk.toLocaleString()}</td>
        <td>${z.road_accessibility}</td>
        <td>${z.priority_tier}</td>
      </tr>`
      )
      .join("");
    win.document.write(`
      <html><head><title>FloodGuard AI Situational Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #0f172a; }
        h1 { color: #0c2340; margin-bottom: 4px; }
        .notice { background: #eff6ff; border: 1px solid #3b82f6; padding: 10px; margin: 12px 0; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 7px; text-align: left; }
        th { background: #0c2340; color: #fff; }
      </style></head><body>
      <h1>FloodGuard AI - Executive Situational Report</h1>
      <p>Generated: ${new Date().toUTCString()} (Demo Mode Client Report)</p>
      <div class="notice"><strong>Disclaimer:</strong> Uses clearly labeled sample/synthetic data and AI decision-support recommendations. Not confirmed emergency instructions.</div>
      <table><thead><tr><th>Rank</th><th>Zone</th><th>Risk</th><th>Impact</th><th>Pop. at Risk</th><th>Roads</th><th>Tier</th></tr></thead><tbody>${rows}</tbody></table>
      <script>window.onload = () => window.print();</script>
      </body></html>
    `);
    win.document.close();
  }

  function handleCsvExport() {
    const headers = [
      "Priority_Rank",
      "Zone_Code",
      "Zone_Name",
      "Risk_Level",
      "Impact_Score",
      "Priority_Tier",
      "Population_At_Risk",
      "Vulnerable_Population",
      "Road_Accessibility",
      "Hospitals",
      "Schools",
      "Data_Type",
    ];
    const rows = allZones.map((z) =>
      [
        z.priority_rank,
        z.zone_code,
        `"${z.name}"`,
        z.risk_level,
        z.impact_score,
        z.priority_tier,
        z.population_at_risk,
        z.vulnerable_population,
        z.road_accessibility,
        z.hospitals_count,
        z.schools_count,
        `"${z.data_type}"`,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "FloodGuard_Priority_Assessment.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Priority ranking CSV exported.");
  }

  function bindEvents() {
    // Sidebar nav & shortcut links
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.goto));
    });

    // Mobile drawer
    document.getElementById("btnMobileMenu").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
      document.getElementById("sidebarBackdrop").classList.toggle("open");
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarBackdrop").classList.remove("open");
    });

    // Prediction presets & prefill
    document.getElementById("predZoneSelect").addEventListener("change", (e) => {
      const z = allZones.find((item) => item.zone_code === e.target.value);
      if (z) fillPredictionForm(z);
    });

    document.getElementById("btnPresetSevere").addEventListener("click", () =>
      fillPredictionForm({
        name: "Delta Lowland Sector X",
        rainfall_intensity_mm_hr: 142,
        water_level_m: 9.1,
        historical_7day_rainfall_mm: 360,
        geo_vulnerability_score: 9.5,
        drainage_condition: "Saturated",
        soil_moisture_pct: 95,
        population_at_risk: 6500,
        vulnerable_population: 1850,
        road_accessibility: "Blocked",
        hospitals_count: 3,
        schools_count: 4,
        infrastructure_criticality: 9.2,
      })
    );

    document.getElementById("btnPresetZoneA").addEventListener("click", () => {
      const zoneA = allZones.find((z) => z.zone_code === "ZONE-A");
      if (zoneA) {
        document.getElementById("predZoneSelect").value = "ZONE-A";
        fillPredictionForm(zoneA);
      }
    });

    document.getElementById("btnPresetLow").addEventListener("click", () =>
      fillPredictionForm({
        name: "Highland Observation Point",
        rainfall_intensity_mm_hr: 16,
        water_level_m: 1.8,
        historical_7day_rainfall_mm: 45,
        geo_vulnerability_score: 2.3,
        drainage_condition: "Good",
        soil_moisture_pct: 36,
        population_at_risk: 350,
        vulnerable_population: 40,
        road_accessibility: "Accessible",
        hospitals_count: 1,
        schools_count: 2,
        infrastructure_criticality: 3.0,
      })
    );

    // Prediction Form Submit
    document.getElementById("predictionForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const selectedCode = document.getElementById("predZoneSelect").value || null;
      const existing = selectedCode ? allZones.find((z) => z.zone_code === selectedCode) : null;

      const payload = {
        zone_code: selectedCode,
        zone_name: document.getElementById("predZoneName").value.trim(),
        district: existing ? existing.district : "AI Simulation District",
        latitude: existing ? existing.latitude : 13.045 + (Math.random() - 0.5) * 0.06,
        longitude: existing ? existing.longitude : 80.235 + (Math.random() - 0.5) * 0.06,
        rainfall_intensity_mm_hr: Number(document.getElementById("predRainfall").value),
        water_level_m: Number(document.getElementById("predWaterLevel").value),
        historical_7day_rainfall_mm: Number(document.getElementById("predHistRainfall").value),
        geo_vulnerability_score: Number(document.getElementById("predGeoVuln").value),
        drainage_condition: document.getElementById("predDrainage").value,
        soil_moisture_pct: Number(document.getElementById("predSoilMoisture").value),
        population_at_risk: Number(document.getElementById("predPopulation").value),
        vulnerable_population: Number(document.getElementById("predVulnerable").value),
        road_accessibility: document.getElementById("predRoadAccess").value,
        hospitals_count: Number(document.getElementById("predHospitals").value),
        schools_count: Number(document.getElementById("predSchools").value),
        infrastructure_criticality: Number(document.getElementById("predInfraCrit").value),
        critical_infrastructure: existing ? existing.critical_infrastructure : "Regional Power & Clinic Utilities",
        alternative_route: existing ? existing.alternative_route : "Elevated Ring Arterial Detour",
        save_to_monitored: document.getElementById("predSaveZone").checked,
      };

      const res = await window.ApiClient.predict(payload);
      const p = res.prediction;
      const imp = res.impact_assessment;

      document.getElementById("predDataTypeBadge").textContent = res.data_type;
      document.getElementById("predictionResultBody").className = "";
      document.getElementById("predictionResultBody").innerHTML = `
        <div class="pred-summary-box">
          <div class="pred-stat">
            <small>Predicted Flood Risk</small>
            <span class="badge ${riskBadgeClass(p.risk_level)}">${p.risk_level}</span>
            <div style="font-size:0.75rem;color:#475569;margin-top:4px;">Confidence: ${(p.confidence * 100).toFixed(1)}%</div>
          </div>
          <div class="pred-stat">
            <small>Composite Impact</small>
            <strong>${imp.impact_score} / 100</strong>
            <div style="font-size:0.75rem;color:#475569;margin-top:2px;">Tier: ${imp.priority_tier}</div>
          </div>
          <div class="pred-stat">
            <small>Priority Rank</small>
            <strong>#${res.projected_priority_rank}</strong>
            <div style="font-size:0.75rem;color:#475569;margin-top:2px;">${res.saved_to_monitored ? "Saved to DB" : "Preview Only"}</div>
          </div>
        </div>
        <div style="font-size:0.82rem;font-weight:600;color:#0c2340;">Key Hydrological Drivers:</div>
        <ul class="drivers-list">
          ${p.key_drivers.map((d) => `<li>${d}</li>`).join("")}
        </ul>
        <div style="font-size:0.82rem;font-weight:600;color:#0c2340;margin-bottom:6px;">Decision-Support Recommendations:</div>
        <div class="rec-list">
          ${res.recommendations
            .map(
              (r) => `<div class="rec-item ${r.urgency === "Immediate" ? "immediate" : ""}"><strong>[${r.urgency}] ${r.category}:</strong> ${r.action}</div>`
            )
            .join("")}
        </div>
      `;

      document.getElementById("predProbChartWrap").classList.remove("hidden");
      window.ChartsManager.renderPredictionProbabilities(p.probabilities);

      if (payload.save_to_monitored) {
        await refreshAllData();
        showToast(`Assessment saved for ${res.zone_name} (Priority #${res.projected_priority_rank}).`);
      } else {
        showToast(`Prediction complete: ${p.risk_level} (Impact ${imp.impact_score}/100).`);
      }
    });

    // Priority Table Filters & Map Locate
    document.getElementById("filterRiskLevel").addEventListener("change", applyPriorityTableFilters);
    document.getElementById("filterRoadStatus").addEventListener("change", applyPriorityTableFilters);
    document.getElementById("priorityTableBody").addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-locate-zone");
      if (!btn) return;
      const zone = allZones.find((z) => z.zone_code === btn.dataset.zoneCode);
      if (zone) {
        switchView("map");
        window.FloodMapManager.focusZone(zone);
      }
    });

    // Map filter buttons
    document.querySelectorAll(".map-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".map-filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        window.FloodMapManager.setFilter(btn.dataset.mapFilter);
      });
    });

    // Alert acknowledge delegation
    document.body.addEventListener("click", async (e) => {
      const ackBtn = e.target.closest(".btn-ack-alert");
      if (!ackBtn) return;
      const alertId = Number(ackBtn.dataset.alertId);
      await window.ApiClient.acknowledgeAlert(alertId);
      await refreshAllData();
      showToast("Alert marked as acknowledged.");
    });

    document.getElementById("alertStatusFilter").addEventListener("change", refreshAllData);

    // Reset Demo Data
    document.getElementById("btnResetDemo").addEventListener("click", async () => {
      await window.ApiClient.resetDemo();
      await refreshAllData();
      showToast("Sample demonstration dataset & rankings restored.");
    });

    // Reports
    document.getElementById("btnDownloadPdfTop").addEventListener("click", handlePdfDownload);
    document.getElementById("btnGeneratePdfMain").addEventListener("click", handlePdfDownload);
    document.getElementById("btnExportCsv").addEventListener("click", handleCsvExport);

    // API Config Modal
    document.getElementById("btnConfigureApi").addEventListener("click", () => {
      document.getElementById("inputApiBaseUrl").value = window.APP_CONFIG.API_BASE_URL;
      document.getElementById("inputForceDemoMode").checked = window.APP_CONFIG.FORCE_DEMO_MODE;
      document.getElementById("apiConfigModal").classList.remove("hidden");
    });
    document.getElementById("btnCloseModal").addEventListener("click", () => {
      document.getElementById("apiConfigModal").classList.add("hidden");
    });
    document.getElementById("btnSaveApiConfig").addEventListener("click", async () => {
      const url = document.getElementById("inputApiBaseUrl").value.trim().replace(/\/+$/, "");
      const forceDemo = document.getElementById("inputForceDemoMode").checked;
      if (url) {
        localStorage.setItem("floodguard_api_url", url);
        window.APP_CONFIG.API_BASE_URL = url;
      }
      localStorage.setItem("floodguard_force_demo", String(forceDemo));
      window.APP_CONFIG.FORCE_DEMO_MODE = forceDemo;
      document.getElementById("apiConfigModal").classList.add("hidden");
      await refreshAllData();
      showToast(window.ApiClient.isLive() ? "Connected to Live Backend." : "Running in Demo Mode.");
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    window.FloodMapManager.init(renderMapInspector);
    bindEvents();
    const initialView = window.location.hash.replace("#", "");
    if (VIEW_TITLES[initialView]) {
      switchView(initialView);
    }
    await refreshAllData();
  });
})();
