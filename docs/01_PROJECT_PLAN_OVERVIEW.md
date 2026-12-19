# 📋 Project Plan & Overview

## 1. Executive Summary & Abstract
The **Smart Sinotruk AI Dump Truck Robot** is a small four-wheel robotic dump truck modeled after a Sinotruk vehicle. The robot combines embedded microcontroller hardware (**Arduino Uno**), Wi-Fi video streaming (**ESP32-CAM**), computer vision object recognition (**OpenCV + YOLOv8**), voice recognition, and a syringe-and-tube hydraulic bucket mechanism, all monitored and controlled via a **Flask** web dashboard over local HTTP.

---

## 2. Project Objectives
1. **Chassis & Drive:** Build a stable 4-wheel chassis driven by 4 DC gearmotors via an H-Bridge driver.
2. **Obstacle Scanning:** Scan left, center, and right using an HC-SR04 ultrasonic sensor mounted on Servo 1.
3. **Wi-Fi Camera Streaming:** Stream video over HTTP from the ESP32-CAM to the host computer.
4. **AI Object Detection:** Process video on the host computer using Python, OpenCV, and YOLOv8.
5. **Multi-Mode Control:** Support manual control (keyboard, voice, web dashboard) and supervised autonomous mode.
6. **Web Dashboard:** Serve a local HTTP control page showing real-time video, telemetry, drive controls, mode switches, and bucket elevation.
7. **Hydraulic Bucket Lift:** Demonstrate rear bucket elevation using a syringe-and-tube hydraulic mechanism driven by Servo 2.
8. **Onboard Telemetry:** Display operational status, mode, and distance on a 16x2 parallel LCD screen.

---

## 3. Project Scope

### Included in Scope
- 4-wheel differential movement (Forward, Backward, Turn Left, Turn Right, Stop).
- ESP32-CAM live stream ingestion via HTTP.
- Computer vision detection of standard object classes (person, bottle, chair, car, etc.).
- Speech recognition via host microphone.
- Local Flask web server dashboard with dead-man safety controls.
- Servo-panned ultrasonic distance scanning.
- Syringe hydraulic bucket mechanism.

### Excluded from Scope
- Road-legal or full-size truck operation.
- Unsupervised autonomous driving near humans or hazards.
- Global GPS navigation or 3D LiDAR SLAM mapping.
- Public internet exposure (operates strictly on private local Wi-Fi).

---

## 4. Phased Development Roadmap

| Phase | Description | Deliverables |
| :---: | :--- | :--- |
| **Phase 1** | System Planning & Specifications | Pin map, architecture diagram, component selection |
| **Phase 2** | Mechanical Assembly | 4-wheel chassis, gearmotors, bucket hinge, camera mount |
| **Phase 3** | Arduino Electronics Setup | H-bridge driver, ultrasonic sensor, 2 servos, 16x2 LCD |
| **Phase 4** | ESP32-CAM Setup | CameraWebServer firmware, local Wi-Fi stream verification |
| **Phase 5** | Python AI & Voice Software | OpenCV frame reader, YOLOv8 model, SpeechRecognition loop |
| **Phase 6** | Flask Web Dashboard | REST APIs, MJPEG video route, hold-to-drive UI, telemetry |
| **Phase 7** | System Integration & Heartbeat | PySerial communication, heartbeat watchdog, auto-stop rules |
| **Phase 8** | Hydraulic Bucket Mechanism | Syringe linkage setup, servo torque testing |
| **Phase 9** | Evaluation & Safety Audit | Performance testing, stopping distances, final report |

---

## 5. Team Metadata
- **Institution:** Wachemo University — College of Engineering and Technology — Department of Software Engineering
- **Advisor:** Mr. Mesay Aschalew (MSc)
- **Team Members:**
  1. Nehimi Gulufa (ID: 1501190)
  2. Natinael Chufamo (ID: 16D5033)
  3. Meseret Gugisa (ID: 1602292)
  4. Hagere Ertiro (ID: 1600668)
