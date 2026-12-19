# 🐍 Python AI & Host Subsystem Plan

## 1. System Overview
The host computer application is built using **Python 3** and operates as a multi-threaded system combining computer vision, speech recognition, PySerial communication, and a Flask REST web server.

---

## 2. Multi-Threading Architecture

```mermaid
flowchart TD
    subgraph Threads
        T1["Thread 1: Flask Web Server (Port 5000)"]
        T2["Thread 2: OpenCV + YOLOv8 Vision Processing"]
        T3["Thread 3: PySerial Telemetry & Heartbeat Loop"]
        T4["Thread 4: SpeechRecognition Voice Listener"]
    end

    STATE["Shared System State (Thread-Safe Lock)"]
    
    T1 <--> STATE
    T2 <--> STATE
    T3 <--> STATE
    T4 <--> STATE
```

---

## 3. AI Computer Vision Module
- **Stream Ingestion:** Ingests MJPEG video from `http://<ESP32_CAM_IP>:81/stream` via `cv2.VideoCapture`.
- **YOLOv8 Inference:** Evaluates frames with `yolov8n.pt` at 0.45 confidence threshold.
- **Annotated Stream:** Draws bounding boxes and class labels onto video frames for the web dashboard `/video_feed` endpoint.
- **Human Safety Trigger:** If a `person` object is detected in front of the vehicle while in `AUTO` mode, an immediate stop command is issued to the Arduino.

---

## 4. Speech Recognition Module
- **Library:** `SpeechRecognition` + `PyAudio`.
- **Microphone Processing:** Adjusts for ambient noise on startup; continuously listens for key phrases.
- **Supported Phrases:**
  - Forward: `"forward"`, `"move forward"`
  - Backward: `"backward"`, `"reverse"`
  - Left: `"left"`, `"turn left"`
  - Right: `"right"`, `"turn right"`
  - Stop: `"stop"`, `"halt"`
  - Bucket: `"bucket up"`, `"bucket down"`
  - Mode: `"automatic mode"`, `"manual mode"`

---

## 5. Serial Watchdog & Dead-Man Switch
- **Heartbeat Thread:** Transmits an `H\n` ASCII character every 300ms to the Arduino.
- **Dead-Man Switch:** In manual mode, if no drive request is received from the browser for over **0.6 seconds**, the server automatically sends `S` (Stop) to halt the motors.
