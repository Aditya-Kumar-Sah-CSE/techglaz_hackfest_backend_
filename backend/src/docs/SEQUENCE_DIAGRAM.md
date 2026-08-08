# Sequence Diagram — Frame Upload to Alert

```mermaid
sequenceDiagram
    participant Mobile as Mobile Camera
    participant API as Express API
    participant Cloud as Cloudinary
    participant AI as Python AI Service
    participant Buf as confidenceBuffer (in-memory)
    participant DB as MongoDB
    participant Officer as officer.service
    participant Mail as Email (SMTP)
    participant IO as Socket.IO
    participant Dash as React Dashboard

    Mobile->>API: POST /api/frame (image, cameraId)
    par Upload frame
        API->>Cloud: upload buffer
        Cloud-->>API: secure_url
    and Analyze frame
        API->>AI: POST /detect (base64 image)
        AI-->>API: { event, confidence, riskScore, objectsDetected }
    end
    API->>Buf: push(cameraId, event, confidence)
    Buf-->>API: { average, shouldAlert }

    alt average < threshold OR window not full
        API-->>Mobile: 200 { alertCreated: false, rollingAverage }
    else average >= threshold (e.g. 4 frames averaging > 90%)
        API->>DB: create Alert (severity, riskScore, recommendedUnits, aiSummary)
        API->>DB: create Evidence (preEventFrames from frameBuffer)
        API->>DB: create Incident (auto incident report)
        API->>Officer: findNearestAvailableOfficer(lat, lng)
        Officer-->>API: { officer, distanceKm }
        API->>Mail: send alert email to officer (+ fallback inbox)
        API->>DB: create Notification (email + socket records)
        API->>IO: emit alert:new { alert, camera, nearestOfficer }
        IO-->>Dash: alert:new (live update)
        API-->>Mobile: 200 { alertCreated: true, alert, evidence, incident }
    end

    Note over Mobile,API: Subsequent frames within the evidence window<br/>are appended as postEventFrames automatically.

    Dash->>API: PATCH /api/alerts/:id/acknowledge { status: "on_the_way" }
    API->>DB: update Alert status + timestamp
    API->>IO: emit alert:updated
    IO-->>Dash: alert:updated (live update)
```
