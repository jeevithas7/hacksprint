/**
 * Interactive Leaflet + OpenStreetMap Flood Risk Map
 */
(function () {
  let mapInstance = null;
  let markersLayer = null;
  let currentFilter = "all";
  let cachedZones = [];
  let onSelectZoneCallback = null;

  const RISK_COLORS = {
    "Severe Risk": "#dc2626",
    "High Risk": "#ea580c",
    "Moderate Risk": "#d97706",
    "Low Risk": "#059669",
  };

  function ensureMap() {
    if (mapInstance) return;
    const container = document.getElementById("floodMap");
    if (!container || typeof L === "undefined") return;

    mapInstance = L.map("floodMap", { zoomControl: true }).setView([13.025, 80.225], 11);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(mapInstance);

    markersLayer = L.layerGroup().addTo(mapInstance);
  }

  function passesFilter(zone) {
    if (currentFilter === "high_severe") {
      return zone.risk_level === "High Risk" || zone.risk_level === "Severe Risk";
    }
    if (currentFilter === "blocked") {
      return zone.road_accessibility === "Blocked";
    }
    if (currentFilter === "critical") {
      return zone.priority_tier === "Critical" || zone.priority_rank <= 3;
    }
    return true;
  }

  function renderMarkers() {
    if (!mapInstance || !markersLayer) return;
    markersLayer.clearLayers();

    const filtered = cachedZones.filter(passesFilter);
    const bounds = [];

    filtered.forEach((zone) => {
      const color = RISK_COLORS[zone.risk_level] || "#2563eb";
      const isUrgent = zone.priority_tier === "Critical" || zone.road_accessibility === "Blocked";
      const latlng = [zone.latitude, zone.longitude];
      bounds.push(latlng);

      // Outer flood risk impact radius circle
      L.circle(latlng, {
        radius: isUrgent ? 1400 : 950,
        color,
        weight: isUrgent ? 2.5 : 1.5,
        fillColor: color,
        fillOpacity: isUrgent ? 0.22 : 0.13,
      }).addTo(markersLayer);

      // Interactive marker
      const marker = L.circleMarker(latlng, {
        radius: isUrgent ? 11 : 8,
        color: isUrgent ? "#0c2340" : "#ffffff",
        weight: isUrgent ? 3 : 2,
        fillColor: color,
        fillOpacity: 0.95,
      }).addTo(markersLayer);

      const popupHtml = `
        <div style="min-width:210px;font-family:Inter,sans-serif;">
          <div style="font-weight:700;color:#0c2340;margin-bottom:4px;">
            #${zone.priority_rank} ${zone.name}
          </div>
          <div style="font-size:12px;margin-bottom:4px;">
            <strong>Risk:</strong> ${zone.risk_level} &bull;
            <strong>Impact:</strong> ${zone.impact_score}/100
          </div>
          <div style="font-size:12px;color:#475569;">
            Pop. at Risk: <strong>${Number(zone.population_at_risk).toLocaleString()}</strong><br/>
            Roads: <strong>${zone.road_accessibility}</strong><br/>
            Hospitals: ${zone.hospitals_count} | Schools: ${zone.schools_count}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on("click", () => {
        if (typeof onSelectZoneCallback === "function") {
          onSelectZoneCallback(zone);
        }
      });
    });

    if (bounds.length > 0) {
      mapInstance.fitBounds(bounds, { padding: [35, 35], maxZoom: 12 });
    }
  }

  window.FloodMapManager = {
    init(onSelectZone) {
      onSelectZoneCallback = onSelectZone;
      ensureMap();
    },
    updateZones(zones) {
      cachedZones = zones || [];
      ensureMap();
      renderMarkers();
    },
    setFilter(filterName) {
      currentFilter = filterName;
      renderMarkers();
    },
    refreshSize() {
      if (mapInstance) {
        setTimeout(() => mapInstance.invalidateSize(), 120);
      }
    },
    focusZone(zone) {
      ensureMap();
      if (mapInstance && zone) {
        mapInstance.setView([zone.latitude, zone.longitude], 13);
        if (typeof onSelectZoneCallback === "function") onSelectZoneCallback(zone);
      }
    },
  };
})();
