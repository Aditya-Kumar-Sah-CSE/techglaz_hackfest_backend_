# GuardianAI Backend — API Documentation

Base URL: `http://localhost:5000/api`

All responses share this envelope:

```json
{ "success": true, "statusCode": 200, "message": "Success", "data": {} }
```

Errors:

```json
{ "success": false, "statusCode": 400, "message": "Validation failed", "details": ["..."] }
```

Routes marked 🔒 require `Authorization: Bearer <token>` (obtained from `/auth/login`).

---

## Auth

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create a dashboard user `{ name, email, password, role? }` |
| POST | `/auth/login` | Login `{ email, password }` -> `{ user, token }` |

## Cameras

| Method | Route | Description |
|---|---|---|
| POST 🔒 | `/cameras` | Register a camera `{ name, location, latitude, longitude, status? }` |
| GET | `/cameras?status=` | List cameras, optional status filter |
| GET | `/cameras/:id` | Get one camera |
| PATCH 🔒 | `/cameras/:id` | Update a camera |
| DELETE 🔒 | `/cameras/:id` | Remove a camera |

## Frame Ingestion

| Method | Route | Description |
|---|---|---|
| POST | `/frame` | Multipart: field `frame` (image file) + field `cameraId`. Runs the full detect -> rolling-confidence -> alert pipeline. |

Response `data` shape:

```json
{
  "aiResult": { "danger": true, "event": "fire", "confidence": 0.97, "riskScore": 96, "objectsDetected": ["fire","smoke"] },
  "frameUrl": "https://res.cloudinary.com/.../frame.jpg",
  "alertCreated": true,
  "rollingAverage": 0.93,
  "alert": { "...": "Alert document" },
  "evidence": { "...": "Evidence document" },
  "incident": { "...": "Incident document" },
  "nearestOfficer": { "officer": { "...": "Officer" }, "distanceKm": 1.42 }
}
```

## Alerts

| Method | Route | Description |
|---|---|---|
| GET | `/alerts?status=&severity=&eventType=&limit=&skip=` | List alerts |
| GET | `/alerts/:id` | Get one alert (populated camera/officer/evidence) |
| PATCH 🔒 | `/alerts/:id/acknowledge` | Officer workflow: `{ status: "acknowledged"|"on_the_way"|"resolved"|"false_alarm", officerId? }` |

## Evidence

| Method | Route | Description |
|---|---|---|
| GET | `/evidence/alert/:alertId` | Evidence bundle (image, video, pre/post-event frames) for one alert |
| GET | `/evidence/camera/:cameraId` | All evidence captured by a camera |

## Officers

| Method | Route | Description |
|---|---|---|
| POST 🔒 | `/officers` | Register an officer `{ name, phone, email?, currentLatitude, currentLongitude, ... }` |
| GET | `/officers?available=&status=` | List officers |
| GET | `/officers/nearest?latitude=&longitude=` | Nearest available officer (Haversine) |
| GET | `/officers/:id` | Get one officer |
| PATCH 🔒 | `/officers/:id` | Update officer (location, availability, status) |
| DELETE 🔒 | `/officers/:id` | Remove officer |

## Notifications

| Method | Route | Description |
|---|---|---|
| GET | `/notifications?officerId=&channel=` | List sent notifications (email + socket audit trail) |

## Dashboard

| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | Total/online/offline cameras, today's & critical alerts, recent alerts, statistics |
| GET | `/dashboard/map` | Live map feed: camera locations + active alerts |

## Incidents

| Method | Route | Description |
|---|---|---|
| GET | `/incidents?status=&incidentType=` | List incident reports |
| GET | `/incidents/:id` | Get one incident report |
| PATCH 🔒 | `/incidents/:id/status` | Update status `{ status: "open"|"in_progress"|"closed" }` |

## Demo (bonus)

| Method | Route | Description |
|---|---|---|
| POST | `/demo/simulate` | `{ cameraId, scenario: "fight"|"fire"|"weapon"|"accident"|"fall"|"woman_harassment" }` — runs a synthetic confidence ramp through the real alert pipeline without needing the Python AI service. |

## Socket.IO events (emitted by the server)

| Event | Payload | When |
|---|---|---|
| `alert:new` | `{ alert, camera, nearestOfficer }` | A new Alert is created |
| `alert:updated` | Alert document | Officer acknowledges / updates status |
| `dashboard:refresh` | — | Hint to re-fetch `/api/dashboard` |
