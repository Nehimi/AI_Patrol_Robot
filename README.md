# 🛡️ AI-Powered Smart Security Surveillance & Patrol Robot

[![Python](https://img.shields.io/badge/Python-3.8%2B-blue.svg)](https://www.python.org/)
[![Arduino](https://img.shields.io/badge/Arduino-Uno-00979D.svg)](https://www.arduino.cc/)
[![ESP32-CAM](https://img.shields.io/badge/ESP32--CAM-Wi--Fi-red.svg)](https://www.espressif.com/)
[![YOLOv8](https://img.shields.io/badge/AI-YOLOv8-00FFFF.svg)](https://docs.ultralytics.com/)
[![Flask](https://img.shields.io/badge/Web-Flask-black.svg)](https://flask.palletsprojects.com/)

An **AI-Powered Smart Security Surveillance and Patrol Robot** designed for monitoring corridors, entrances, and security zones. The system integrates low-level embedded hardware control (**Arduino Uno**), Wi-Fi video streaming (**ESP32-CAM**), real-time computer vision & voice recognition (**Python, OpenCV, YOLOv8, SpeechRecognition**), and a browser-based dashboard hosted via a **Flask** web server over local HTTP.

---

## 📌 Key Capabilities

- 🎥 **Live Wi-Fi Surveillance Stream:** Streams real-time MJPEG video from the ESP32-CAM to a host application.
- 🧠 **AI Computer Vision (OpenCV & YOLOv8):** Detects people, vehicles, and objects in real-time with bounding box overlays.
- 🎙 **Voice Command Integration:** Allows hands-free robot operation using computer microphone commands.
- 🌐 **Web Monitoring Dashboard:** Flask HTTP interface for driving, viewing camera feed, toggling modes, and inspecting telemetry.
- 🤖 **3 Operational Modes:**
  - **Manual Monitoring Mode:** Driven via web UI, keyboard hotkeys, or voice commands with local obstacle auto-stop safety.
  - **Supervised Patrol Mode:** Drives forward for fixed intervals, pauses, scans surroundings (Left/Center/Right), and reports obstacles.
  - **Stationary Surveillance Mode:** Remains stationary while continuously streaming video and performing AI detection.
- 📹 **Pan/Tilt Camera Servo Control:** Servo 2 adjusts camera angle to Left (45°), Center (90°), or Right (135°).
- 📟 **Onboard Telemetry Display:** 16x2 LCD screen showing real-time system status, state messages, and scanned distances.

---

## 🏗 System Architecture

```mermaid
flowchart TD
    subgraph S1["Inputs and Interfaces"]
        CAM["ESP32-CAM Video Stream"]
        MIC["Computer Microphone"]
        WEB["Browser Dashboard / Mobile"]
    end

    subgraph S2["Host Computer - Python Application"]
        YOLO["OpenCV + YOLOv8 Object Recognition"]
        VOICE["SpeechRecognition Voice Processor"]
        FLASK["Flask Web Server - Port 5000"]
        STATE["Central System Logic and Watchdog"]
    end

    subgraph S3["Robot Hardware"]
        ARDUINO["Arduino Uno Controller @ 9600 Baud"]
        MOTORS["4x DC Motors + L293D H-Bridge"]
        SERVO1["Servo 1 - Sensor Pan D9"]
        SERVO2["Servo 2 - Camera Angle D3"]
        LCD["16x2 LCD Display"]
        HCSR04["HC-SR04 Ultrasonic Sensor"]
    end

    CAM -->|"MJPEG Feed"| YOLO
    MIC -->|"Audio Stream"| VOICE
    WEB -->|"HTTP Requests"| FLASK

    YOLO --> STATE
    VOICE --> STATE
    FLASK --> STATE

    STATE -->|"USB Serial @ 9600 Baud"| ARDUINO
    ARDUINO --> MOTORS
    ARDUINO --> SERVO1
    ARDUINO --> SERVO2
    ARDUINO --> LCD
    HCSR04 --> ARDUINO
    ARDUINO -->|"Serial Feedback"| STATE
```

---

## 🛠 Complete Arduino Uno Pin Mapping & Hardware Schematic

### 1. Arduino Uno Pin Allocation Table

| Arduino Pin | Connected Module / Component | Signal Description | Electrical Type |
| :---: | :--- | :--- | :--- |
| **`D2`** | Motor Driver (L293D) | IN4 (Right motors direction) | Digital Output |
| **`D3`** | Servo Motor 2 | Camera Angle Servo Signal | PWM Servo Output |
| **`D4`** | Motor Driver (L293D) | IN3 (Right motors direction) | Digital Output |
| **`D5`** | Motor Driver (L293D) | EN1 / Enable 1 (Left speed PWM) | PWM Output |
| **`D6`** | Motor Driver (L293D) | EN2 / Enable 2 (Right speed PWM) | PWM Output |
| **`D7`** | Motor Driver (L293D) | IN1 (Left motors direction) | Digital Output |
| **`D8`** | Motor Driver (L293D) | IN2 (Left motors direction) | Digital Output |
| **`D9`** | Servo Motor 1 | Ultrasonic Sensor Panning Signal | PWM Servo Output |
| **`D10`** | HC-SR04 Ultrasonic | TRIG (Trigger pulse output) | Digital Output |
| **`D11`** | HC-SR04 Ultrasonic | ECHO (Echo pulse input) | Digital Input |
| **`D12`** | 16x2 Parallel LCD | Data Pin D6 | Digital Output |
| **`D13`** | 16x2 Parallel LCD | Data Pin D7 | Digital Output |
| **`A0`** | 16x2 Parallel LCD | RS (Register Select) | Digital Output |
| **`A1`** | 16x2 Parallel LCD | Enable (E) | Digital Output |
| **`A2`** | 16x2 Parallel LCD | Data Pin D4 | Digital Output |
| **`A3`** | 16x2 Parallel LCD | Data Pin D5 | Digital Output |
| **`USB`** | Computer | USB Serial Communication | **9600 Baud** |

---

### 2. L293D H-Bridge IC Pin Map (Bare IC Configuration)

| L293D IC Pin | Signal Label | Proposed Connection |
| :---: | :--- | :--- |
| **1 (1,2EN)** | Channel A Enable | Arduino **`D5`** (PWM) |
| **2 (1A)** | Channel A Input 1 | Arduino **`D7`** |
| **3 (1Y)** | Channel A Output 1 | Left Motor Pair Terminal 1 |
| **4, 5** | Common Ground | Common GND |
| **6 (2Y)** | Channel A Output 2 | Left Motor Pair Terminal 2 |
| **7 (2A)** | Channel A Input 2 | Arduino **`D8`** |
| **8 (VCC2)** | Motor Power | External Motor Positive Supply |
| **9 (3,4EN)** | Channel B Enable | Arduino **`D6`** (PWM) |
| **10 (3A)** | Channel B Input 3 | Arduino **`D4`** |
| **11 (3Y)** | Channel B Output 3 | Right Motor Pair Terminal 1 |
| **12, 13** | Common Ground | Common GND |
| **14 (4Y)** | Channel B Output 4 | Right Motor Pair Terminal 2 |
| **15 (4A)** | Channel B Input 4 | Arduino **`D2`** |
| **16 (VCC1)** | Logic Power | Arduino 5V |

---

### 3. Command Set Reference (Serial @ 9600 Baud)

| Character | Command Action | Description |
| :---: | :--- | :--- |
| **`F`** | Move Forward | Moves robot forward with ultrasonic obstacle safety check (20cm) |
| **`B`** | Move Backward | Reverses all 4 drive motors |
| **`L`** | Turn Left | Rotates robot left |
| **`R`** | Turn Right | Rotates robot right |
| **`S`** | Stop | Halts all drive motors immediately |
| **`C`** | Scan Surroundings | Servo 1 scans Left (150°), Center (90°), Right (30°) & displays distances |
| **`P`** | Supervised Patrol | Drives forward for 2s, pauses, and performs automatic scan |
| **`V`** | Camera Left | Servo 2 rotates camera angle to **45°** |
| **`N`** | Camera Center | Servo 2 rotates camera angle to **90°** |
| **`M`** | Camera Right | Servo 2 rotates camera angle to **135°** |

> ⚠️ **Important Wiring Rules:**
> - **Common Ground:** Arduino GND, Motor Driver GND, Servo Power Supply GND, and ESP32-CAM GND **must all be joined together**.
> - **Power Isolation:** Do **NOT** power the DC gearmotors or servos directly from the Arduino 5V pin. Use separate regulated power sources.

---

## 📚 Project Documentation Index

Detailed documentation for each subsystem can be found in the [`docs/`](file:///D:/Sinotruk_Robot/docs/) directory:

- 📋 [01_PROJECT_PLAN_OVERVIEW.md](file:///D:/Sinotruk_Robot/docs/01_PROJECT_PLAN_OVERVIEW.md) — Executive summary, objectives, scope, and project roadmap.
- 🔌 [02_HARDWARE_WIRING_PLAN.md](file:///D:/Sinotruk_Robot/docs/02_HARDWARE_WIRING_PLAN.md) — Arduino Uno master pin table, L293D H-bridge, LCD, servos, & power schematics.
- 🐍 [03_PYTHON_AI_SYSTEM_PLAN.md](file:///D:/Sinotruk_Robot/docs/03_PYTHON_AI_SYSTEM_PLAN.md) — Multi-threaded Python architecture, YOLOv8 vision, voice recognition, and watchdog.
- ⚡ [04_ARDUINO_FIRMWARE_PLAN.md](file:///D:/Sinotruk_Robot/docs/04_ARDUINO_FIRMWARE_PLAN.md) — Serial protocol commands, state machine, LCD display, & safety rules.
- 🌐 [05_WEB_DASHBOARD_PLAN.md](file:///D:/Sinotruk_Robot/docs/05_WEB_DASHBOARD_PLAN.md) — Flask REST API specification and hold-to-drive Web UI pattern.
- 🧪 [06_TESTING_SAFETY_PLAN.md](file:///D:/Sinotruk_Robot/docs/06_TESTING_SAFETY_PLAN.md) — Subsystem testing matrix, risk management, and electrical/mechanical safety controls.

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- Python 3.8+
- Arduino IDE
- ESP32 Board Support in Arduino IDE

### 2. Python Host Software Setup
```bash
# Clone the repository
git clone https://github.com/Nehimi/AI_Patrol_Robot.git
cd AI_Patrol_Robot/python_app

# Create virtual environment & install dependencies
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Uploading Firmware to Arduino Uno
1. Open [`arduino/patrol_robot.ino`](file:///D:/Sinotruk_Robot/arduino/patrol_robot.ino) in Arduino IDE.
2. Select **Tools -> Board -> Arduino Uno**.
3. Select your Serial Port and click **Upload**.

---

## 👥 Project Team & Credits

**Wachemo University**  
*College of Engineering and Technology — Department of Software Engineering*

- **Title:** AI-POWERED SMART SECURITY SURVEILLANCE AND PATROL ROBOT
- **Submitted to:** Mr. Mesay Aschalew (MSc)

| No. | Group Member | Student ID |
| :---: | :--- | :---: |
| 1 | Nehimi Gulufa | 1501190 |
| 2 | Natinael Chufamo | 16D5033 |
| 3 | Meseret Gugisa | 1602292 |
| 4 | Hagere Ertiro | 1600668 |

---

## 📄 License

This project is open-source and developed for educational and research purposes.
