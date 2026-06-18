GrowBox — Indoor cultivation monitoring & automation

This repo provides a starter scaffold for a GrowBox system using ESP32 + MQTT, InfluxDB, Grafana and a Node.js backend with a React frontend.

Services (docker-compose): mosquitto, influxdb, grafana, mqtt2influxdb, backend, frontend

Quick start

- Copy `.env.example` to `backend/.env` and set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` if you want alerts.
- From repository root:

```powershell
docker-compose up -d --build
```

- Backend API: http://localhost:4000
- Frontend (vite dev): http://localhost:5173
- Grafana: http://localhost:3000 (admin/admin)
- InfluxDB: http://localhost:8086

Notes

- Persisted rules, schedules and alerts are stored in SQLite (`/data/app.db` inside backend container).
- MQTT topics used:
  - `grow/sensors` (JSON payload with sensor values)
  - `grow/actuators/set` (JSON command from backend to ESP32)
  - `grow/actuators/state` (ESP32 publishes current relay states)

Example rule row (in DB):
- metric: soil1
- operator: <
- value: 30
- action: {"relay":"r1","state":"ON"}

Next steps

- Harden Influx/Grafana access and configure dashboards.
- Improve rules engine for complex expressions.
- Add alert evaluation and notification history.
- Add WebSocket for real-time frontend updates.

Backend API endpoints

- `GET /api/sensors/latest` — latest sensor values from MQTT
- `GET /api/sensors/history?metric=tIn&from=-24h` — proxy query to InfluxDB
- `GET /api/actuators/state` — current relay states
- `POST /api/actuators/set` — set relay state: `{ "relay": "r1", "state": "ON" }`
- `GET /api/rules` — list automation rules
- `POST /api/rules` — create rule
- `DELETE /api/rules/:id` — delete rule
- `GET /api/schedules` — list schedules
- `POST /api/schedules` — create schedule
- `DELETE /api/schedules/:id` — delete schedule
- `GET /api/alerts` — list alert thresholds
- `POST /api/alerts` — create alert threshold
- `DELETE /api/alerts/:id` — delete alert threshold
- `POST /api/alerts/test` — send a Telegram alert test message

MQTT examples

- Sensor payload (publish to `grow/sensors`):
  ```json
  {
    "tIn": 28.2,
    "hIn": 55,
    "tExt": 21.4,
    "hExt": 70,
    "tWater": 24.3,
    "soil1": 32,
    "soil2": 35,
    "LtR": 1.2
  }
  ```
- Actuator command (publish from backend to `grow/actuators/set`):
  ```json
  { "relay": "r1", "state": "ON" }
  ```
- Actuator state report (ESP32 publishes to `grow/actuators/state`):
  ```json
  { "r1": "ON", "r2": "OFF", "r3": "OFF", "r4": "ON" }
  ```
