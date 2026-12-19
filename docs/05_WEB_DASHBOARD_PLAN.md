# 🌐 Web Dashboard & API Plan

## 1. Dashboard UI Layout
The dashboard is served by Flask at `http://<COMPUTER_IP>:5000` and designed for responsive desktop and mobile browser control:

1. **Header Bar:** Project title, live connection status badges (Arduino, Camera, Mode).
2. **Live Video Feed:** Displaying annotated MJPEG stream from `/video_feed`.
3. **Drive Control Pad:**
   - Press-and-hold buttons for **Forward**, **Backward**, **Left**, **Right**.
   - Large Red **EMERGENCY STOP** button.
4. **Mode & Bucket Panel:**
   - Toggle switch for **Manual / Supervised Auto**.
   - **Bucket Up** and **Bucket Down** action buttons.
5. **Live Telemetry Box:** Displaying ultrasonic distance (cm), active YOLO detections, and last command received.

---

## 2. REST API Specification

### `GET /video_feed`
Streams multipart MJPEG video annotated with YOLO bounding boxes.

### `POST /api/drive`
- **Request Body:** `{"command": "F"}` (Options: `F`, `B`, `L`, `R`, `S`)
- **Response:** `{"success": true, "command": "F"}`

### `POST /api/mode`
- **Request Body:** `{"mode": "MANUAL"}` or `{"mode": "AUTO"}`
- **Response:** `{"success": true, "mode": "AUTO"}`

### `POST /api/bucket`
- **Request Body:** `{"action": "UP"}` or `{"action": "DOWN"}`
- **Response:** `{"success": true, "action": "UP"}`

### `GET /api/status`
- **Response:**
```json
{
  "mode": "MANUAL",
  "distance": 28,
  "detections": ["person", "chair"],
  "arduino_connected": true,
  "camera_connected": true,
  "last_command": "F"
}
```

### `POST /api/stop`
- **Response:** `{"success": true, "status": "STOPPED"}`
