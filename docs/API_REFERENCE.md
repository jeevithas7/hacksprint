# REST API Reference

Base URL (Local): `http://127.0.0.1:8000`
Interactive OpenAPI Docs: `http://127.0.0.1:8000/docs`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health and ML model readiness |
| `GET` | `/api/dashboard` | KPIs, risk distribution, top 5 priority zones, recent alerts & predictions |
| `GET` | `/api/zones` | All monitored zones sorted by priority rank (`?risk_level=...&road_accessibility=...`) |
| `GET` | `/api/zones/{zone_code}` | Detailed telemetry & recommendations for a specific zone |
| `POST` | `/api/predict` | Runs ML risk prediction + impact score + recommendations; optionally saves to SQLite |
| `GET` | `/api/alerts` | List flood alerts (`?status=Active` or `Acknowledged`) |
| `POST` | `/api/alerts/{alert_id}/acknowledge` | Mark an alert as acknowledged |
| `GET` | `/api/model/metrics` | Returns accuracy, precision, recall, F1, confusion matrix, and feature importances |
| `POST` | `/api/demo/reset` | Resets SQLite database to the initial sample scenario (including Zone A & Zone B) |
| `GET` | `/api/reports/pdf` | Downloads formatted executive PDF situational report |
