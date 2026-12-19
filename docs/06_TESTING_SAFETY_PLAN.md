# 🧪 Testing & Safety Plan

## 1. Subsystem Verification Matrix

| Subsystem | Test Method | Acceptance Criteria |
| :--- | :--- | :--- |
| **Drive Motors** | Raise chassis; command F, B, L, R, S | All 4 wheels turn in correct direction; stop works instantly |
| **Motor Driver Thermal** | Run continuous turns for 2 minutes | H-bridge temperature stays within safe limits (< 70°C) |
| **Ultrasonic Sensor** | Compare HC-SR04 reading against physical ruler | Measurement error < ±2 cm between 5 cm and 200 cm |
| **Servo Panning** | Command 45°, 90°, 135° positions | Servo turns smoothly without binding or wire snagging |
| **ESP32-CAM Feed** | Ingest stream over Wi-Fi | Continuous video at 15+ FPS with low latency (< 300ms) |
| **YOLO Recognition** | Present common objects to camera | Object labels correctly identified and drawn on feed |
| **Voice Control** | Speak drive & bucket commands | Accuracy > 85% in quiet environment |
| **Dead-Man Switch** | Close web tab while driving | Robot automatically stops within 600ms |

---

## 2. Risk Management & Control Measures

| Risk Scenario | Hazard | Control Measure |
| :--- | :--- | :--- |
| **Motor Driver Overcurrent** | Overheating or chip damage | Verify motor stall current; use correctly rated H-bridge |
| **Battery Short Circuit** | Thermal hazard or battery failure | Insulate terminals; use inline fuse protection |
| **Unexpected Motion** | Collision during testing | Test with wheels raised off ground; keep physical power switch handy |
| **Loss of Serial Link** | Runaway robot | Arduino heartbeat watchdog timer cuts motor power within 1s |
| **Wi-Fi Lag / Disconnect** | Lost web control | Hold-to-drive pattern + Python dead-man switch stops robot |
| **Hydraulic Syringe Leaks** | Water on electronic components | Keep tubing routed away from Arduino/ESP32 boards |
