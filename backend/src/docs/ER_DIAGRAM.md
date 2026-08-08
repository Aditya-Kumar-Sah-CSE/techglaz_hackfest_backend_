# Entity-Relationship Diagram

```mermaid
erDiagram
    CAMERA ||--o{ ALERT : triggers
    CAMERA ||--o{ EVIDENCE : captures
    CAMERA ||--o{ INCIDENT : "located at"
    ALERT ||--|| EVIDENCE : "has one"
    ALERT ||--|| INCIDENT : "generates one"
    ALERT ||--o{ NOTIFICATION : "sends"
    ALERT }o--|| OFFICER : "assigned to"
    OFFICER ||--o{ NOTIFICATION : "receives"
    USER {
        string name
        string email
        string password
        string role
    }
    CAMERA {
        string name
        string location
        number latitude
        number longitude
        string status
        date lastFrameAt
    }
    ALERT {
        ObjectId camera FK
        string eventType
        number confidence
        number riskScore
        string severity
        string status
        object location
        string image
        string videoClip
        string aiSummary
        string_array objectsDetected
        boolean isWomenSafety
        boolean isHealthcare
        string_array recommendedUnits
        string suggestedAction
        object nearestHospital
        ObjectId evidence FK
        ObjectId incident FK
        ObjectId assignedOfficer FK
    }
    EVIDENCE {
        ObjectId alert FK
        ObjectId camera FK
        string image
        string video
        array preEventFrames
        array postEventFrames
        string aiSummary
        date timestamp
    }
    OFFICER {
        string name
        string phone
        string email
        string badgeNumber
        number currentLatitude
        number currentLongitude
        boolean available
        string status
    }
    NOTIFICATION {
        ObjectId alert FK
        ObjectId officer FK
        string channel
        string message
        string status
        date sentAt
    }
    INCIDENT {
        string incidentNumber
        ObjectId alert FK
        ObjectId camera FK
        string incidentType
        date time
        object location
        number confidence
        number riskScore
        string_array objectsDetected
        string aiSummary
        string suggestedAction
        string_array evidenceUrls
        string status
    }
```
