# Architecture

```mermaid
flowchart LR
    subgraph Client
        Mobile["Mobile Camera App\n(continuous frame stream)"]
        Dashboard["React Dashboard\n(Socket.IO client)"]
    end

    subgraph Node["Node.js Backend (Express)"]
        API["REST API\ncontrollers / routes"]
        MW["Middlewares\nauth, validate, upload, error"]
        SVC["Service Layer\nalert, frame, officer, evidence,\nincident, notification, dashboard"]
        REPO["Repository Layer\nMongoose data access"]
        SOCKET["Socket.IO Server"]
        JOBS["Cron Jobs\nevidence clip GC, stale camera sweep"]
        AICLIENT["ai/aiClient.js"]
        CONFBUF["ai/confidenceBuffer.js\n(rolling average)"]
        FRAMEBUF["ai/frameBuffer.js\n(pre/post-event frames)"]
    end

    subgraph Python["AI Service (FastAPI)"]
        YOLO["YOLOv8 Detector"]
        FIRE["Fire/Smoke Heuristic (OpenCV)"]
        MOTION["Motion Estimator"]
        WOMEN["Women-Safety Classifier"]
        HEALTH["Healthcare Classifier"]
    end

    DB[("MongoDB")]
    CLOUD[("Cloudinary\nimage/video storage")]
    MAIL[("SMTP Email")]

    Mobile -- "POST /api/frame (multipart)" --> API
    API --> MW --> SVC
    SVC --> REPO --> DB
    SVC --> AICLIENT
    AICLIENT -- "POST /detect (base64 frame)" --> YOLO
    YOLO --> FIRE
    YOLO --> MOTION
    MOTION --> WOMEN
    MOTION --> HEALTH
    YOLO --> Python
    Python -- "{ event, confidence, riskScore, objectsDetected }" --> AICLIENT
    AICLIENT --> CONFBUF
    CONFBUF -- "rolling avg >= threshold" --> SVC
    SVC --> FRAMEBUF
    SVC -- "upload frame/clip" --> CLOUD
    SVC -- "alert email" --> MAIL
    SVC --> SOCKET
    SOCKET -- "alert:new / alert:updated" --> Dashboard
    Dashboard -- "REST reads" --> API
    JOBS --> SVC
```

## Layered backend design

```
Controller  -> thin, only req/res + delegates to a service
Service     -> business logic, orchestrates repositories + AI client + notifications
Repository  -> the only layer that talks to Mongoose models
Model       -> schema + validation
```

This keeps the AI/service integration, notification fan-out, and evidence
clip assembly testable in isolation from Express request/response objects.
