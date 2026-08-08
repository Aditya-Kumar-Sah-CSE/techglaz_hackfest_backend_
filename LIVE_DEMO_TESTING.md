# GuardianAI: End-to-End Live Demo and Testing Guide

## Demo story

Say: “GuardianAI receives camera frames, asks an AI service what is happening, waits for repeated high-confidence evidence, and only then creates an emergency alert. It preserves evidence, creates an incident report, finds the nearest officer, notifies responders, and updates a live dashboard.”

## Before the presentation

Have  Node.js, Python 3.10+, MongoDB, and `GuardianAI/backend/.env` ready. Cloudinary and SMTP credentials are optional. The synthetic demo needs the backend and MongoDB, but does not need the Python service or a physical camera.

## Start services

Optional AI terminal:

```powershell
cd GuardianAI\ai-service
.venv\Scripts\Activate.ps1
python app.py
```

Backend terminal:

```powershell
cd GuardianAI\backend
npm run dev
```

Check both services:

```powershell
Invoke-RestMethod http://localhost:8000/health
Invoke-RestMethod http://localhost:5000/health
```

Both should return JSON containing `status: "ok"`.

## Create a camera

Copy the returned MongoDB `_id`:

```powershell
$camera = Invoke-RestMethod -Method Post `
  -Uri http://localhost:5000/api/cameras `
  -ContentType 'application/json' `
  -Body '{"name":"College Main Gate","location":"TechGlaz College Main Gate","latitude":12.9716,"longitude":77.5946,"status":"online"}'
$camera | ConvertTo-Json -Depth 8
$cameraId = $camera.data._id
```

If authentication is enabled for this route, first login and send `Authorization: Bearer <token>`.

## Run the guaranteed full-pipeline demo

Use `fire` first. Other valid scenarios are `fight`, `accident`, `fall`, and `woman_harassment`.

```powershell
$result = Invoke-RestMethod -Method Post `
  -Uri http://localhost:5000/api/demo/simulate `
  -ContentType 'application/json' `
  -Body (@{ cameraId = $cameraId; scenario = 'fire' } | ConvertTo-Json)
$result | ConvertTo-Json -Depth 12
```

Show the confidence buildup:

```powershell
$result.data.frames | Format-Table confidence, rollingAverage, alertCreated
```

Explain that early frames build confidence but do not alert; confirmation frames fill the rolling window; the final average crosses the configured threshold; and the response contains the generated alert, evidence, and incident.

## Inspect results

```powershell
Invoke-RestMethod http://localhost:5000/api/alerts | ConvertTo-Json -Depth 12
Invoke-RestMethod http://localhost:5000/api/incidents | ConvertTo-Json -Depth 12
Invoke-RestMethod http://localhost:5000/api/dashboard | ConvertTo-Json -Depth 12
Invoke-RestMethod http://localhost:5000/api/dashboard/map | ConvertTo-Json -Depth 12
```

Point out that one event becomes an operational alert, formal incident report, evidence, dashboard statistics, and map data.

## Demonstrate officer response

```powershell
$alertId = $result.data.alert._id
Invoke-RestMethod -Method Patch -Uri "http://localhost:5000/api/alerts/$alertId/acknowledge" -ContentType 'application/json' -Body '{"status":"acknowledged"}' | ConvertTo-Json -Depth 10
Invoke-RestMethod -Method Patch -Uri "http://localhost:5000/api/alerts/$alertId/acknowledge" -ContentType 'application/json' -Body '{"status":"on_the_way"}' | ConvertTo-Json -Depth 10
Invoke-RestMethod -Method Patch -Uri "http://localhost:5000/api/alerts/$alertId/acknowledge" -ContentType 'application/json' -Body '{"status":"resolved"}' | ConvertTo-Json -Depth 10
```

Explain that `false_alarm` is also supported, so responders can close an incorrect detection safely.

## Optional Socket.IO demonstration

Connect a client to `http://localhost:5000` and listen for `alert:new`, `alert:updated`, and `dashboard:refresh`. Run another simulation and show that the connected dashboard receives the event immediately.

## Optional real-camera test

```powershell
curl.exe -X POST http://localhost:5000/api/frame `
  -F "cameraId=$cameraId" `
  -F "frame=@C:\path\to\sample.jpg"
```

This exercises AI detection, Cloudinary upload, frame buffering, and the alert pipeline. Detection quality varies because some events are heuristics; use simulation for a guaranteed result.

## Recommended presentation order

1. Explain camera → backend → AI → response architecture.
2. Show health checks.
3. Register the college-gate camera.
4. Run the fire simulation.
5. Display the confidence table and explain noise protection.
6. Show alert, evidence, and incident JSON.
7. Change the officer status to acknowledged, on the way, and resolved.
8. Show dashboard/map data and mention Socket.IO.
9. Show the real frame route only if time remains.

## Troubleshooting

| Problem | Fix |
|---|---|
| MongoDB connection fails | Start MongoDB or correct `MONGO_URI`. |
| Camera not found | Use the 24-character `_id` returned when creating it. |
| Email fails | Leave SMTP unset for the demo; alert creation continues. |
| Cloudinary fails | Configure credentials or use simulation. |
| YOLO download fails | Continue with simulation; it is intentionally independent. |
| 401 response | Login and add a Bearer token. |

## Closing statement

“The important design decision is that GuardianAI does not react to one uncertain frame. It combines AI confidence over time, calculates severity, stores evidence, creates an incident, finds a responder, and keeps the dashboard updated. That turns computer vision into an actionable emergency-response system.”
