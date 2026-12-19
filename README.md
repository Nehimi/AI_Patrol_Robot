# 🚚 Smart Sinotruk AI Dump Truck Robot

[![Python](https://img.shields.io/badge/Python-3.8%2B-blue.svg)](https://www.python.org/)
[![Arduino](https://img.shields.io/badge/Arduino-Uno-00979D.svg)](https://www.arduino.cc/)
[![ESP32-CAM](https://img.shields.io/badge/ESP32--CAM-Wi--Fi-red.svg)](https://www.espressif.com/)
[![YOLOv8](https://img.shields.io/badge/AI-YOLOv8-00FFFF.svg)](https://docs.ultralytics.com/)
[![Flask](https://img.shields.io/badge/Web-Flask-black.svg)](https://flask.palletsprojects.com/)

A four-wheel dump truck robot styled after a **Sinotruk** vehicle. It combines low-level embedded hardware control (**Arduino Uno**), Wi-Fi video streaming (**ESP32-CAM**), real-time computer vision & voice recognition (**Python, OpenCV, YOLOv8, SpeechRecognition**), and a browser-based dashboard hosted via a **Flask** web server over local HTTP.

---

## 📌 Features

- 🎥 **Real-time Wi-Fi Video Feed:** Streams live MJPEG video from the ESP32-CAM to a computer host application.
- 🧠 **AI Computer Vision (YOLOv8 & OpenCV):** Detects common objects and humans in real-time with bounding box overlays.
- 🎙 **Voice Command Control:** Allows hands-free robot operation using a microphone ("forward", "stop", "automatic mode", "bucket up", etc.).
- 🌐 **Web Control Dashboard:** Responsive Flask HTTP dashboard for driving, mode switching, bucket actuation, and telemetry display.
- 🤖 **Dual Operating Modes:**
  - **Manual Mode:** Drive via web UI buttons, keyboard hotkeys, or voice commands.
  - **Supervised Autonomous Mode:** Navigates while automatically stopping for detected obstacles or humans.
- 🏗 **Hydraulic Bucket Lift Demonstration:** Syringe-and-tube hydraulic mechanism driven by a servo linkage to raise and lower the rear dump bucket.
- 📟 **Onboard Telemetry:** 16x2 LCD screen showing current status, mode, and distance readings.

---

## 🏗 System Architecture

```mermaid
flowchart TD
    subgraph S1["Inputs and Interfaces"]
        CAM["ESP32-CAM Video Stream"]
        MIC["Computer Microphone"]
        WEB["Browser Dashboard / Phone"]
    end

    subgraph S2["Host Computer - Python Application"]
        YOLO["OpenCV + YOLOv8 Object Recognition"]
        VOICE["SpeechRecognition Voice Processor"]
        FLASK["Flask Web Server - Port 5000"]
        STATE["Central System Logic and Watchdog"]
    end

    subgraph S3["Robot Hardware"]
        ARDUINO["Arduino Uno Controller"]
        MOTORS["4x DC Gearmotors + H-Bridge"]
        SERVO1["Servo 1 - Ultrasonic Scan"]
        SERVO2["Servo 2 - Syringe Bucket Lift"]
        LCD["16x2 LCD Display"]
        HCSR04["HC-SR04 Ultrasonic Sensor"]
    end

    CAM -->|"MJPEG Feed"| YOLO
    MIC -->|"Audio Stream"| VOICE
    WEB -->|"HTTP Requests"| FLASK

    YOLO --> STATE
    VOICE --> STATE
    FLASK --> STATE

    STATE -->|"USB Serial @ 115200 Baud"| ARDUINO
    ARDUINO --> MOTORS
    ARDUINO --> SERVO1
    ARDUINO --> SERVO2
    ARDUINO --> LCD
    HCSR04 --> ARDUINO
    ARDUINO -->|"Telemetry JSON"| STATE
```

---

## 🛠 Complete Arduino Uno Pin Mapping

### 1. Arduino Master Pin Allocation Table

| Arduino Pin | Connected Component | Function / Signal | Type / Notes |
| :---: | :--- | :--- | :--- |
| **`D2`** | Motor Driver (Channel B) | IN4 (Right motors direction) | Digital Output |
| **`D3`** | Servo Motor 2 | Bucket Syringe Linkage Signal | PWM Servo Output |
| **`D4`** | Motor Driver (Channel B) | IN3 (Right motors direction) | Digital Output |
| **`D5`** | Motor Driver (Channel A) | ENA / Enable A (Left motors speed) | PWM Speed Output |
| **`D6`** | Motor Driver (Channel B) | ENB / Enable B (Right motors speed) | PWM Speed Output |
| **`D7`** | Motor Driver (Channel A) | IN1 (Left motors direction) | Digital Output |
| **`D8`** | Motor Driver (Channel A) | IN2 (Left motors direction) | Digital Output |
| **`D9`** | Servo Motor 1 | Ultrasonic Scan Panning Signal | PWM Servo Output |
| **`D10`** | HC-SR04 Ultrasonic | TRIG (Trigger pulse output) | Digital Output |
| **`D11`** | HC-SR04 Ultrasonic | ECHO (Echo pulse input) | Digital Input |
| **`D12`** | 16x2 LCD Display | Data Pin D6 | Digital Output |
| **`D13`** | 16x2 LCD Display | Data Pin D7 | Digital Output |
| **`A0`** | 16x2 LCD Display | RS (Register Select) | Digital Output |
| **`A1`** | 16x2 LCD Display | Enable (E) | Digital Output |
| **`A2`** | 16x2 LCD Display | Data Pin D4 | Digital Output |
| **`A3`** | 16x2 LCD Display | Data Pin D5 | Digital Output |
| **`USB`** | Computer | Serial Communication | 115200 Baud |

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

> ⚠️ **Important Wiring Rules:**
> - **Common Ground:** Arduino GND, Motor Driver GND, Servo Power Supply GND, and ESP32-CAM GND **must all be joined together**.
> - **Power Isolation:** Do **NOT** power the DC gearmotors or servos directly from the Arduino 5V pin. Use separate regulated power sources.

---

## 📚 Project Documentation Index

Detailed documentation for each subsystem can be found in the [`docs/`](file:///D:/Sinotruk_Robot/docs/) directory:

- 📋 [01_PROJECT_PLAN_OVERVIEW.md](file:///D:/Sinotruk_Robot/docs/01_PROJECT_PLAN_OVERVIEW.md) — Executive summary, objectives, scope, and project roadmap.
- 🔌 [02_HARDWARE_WIRING_PLAN.md](file:///D:/Sinotruk_Robot/docs/02_HARDWARE_WIRING_PLAN.md) — Arduino Uno master pin table, L293D H-bridge, LCD, servos, & power schematics.
- 🐍 [03_PYTHON_AI_SYSTEM_PLAN.md](file:///D:/Sinotruk_Robot/docs/03_PYTHON_AI_SYSTEM_PLAN.md) — Multi-threaded Python architecture, YOLOv8 vision, voice recognition, and watchdog.
- ⚡ [04_ARDUINO_FIRMWARE_PLAN.md](file:///D:/Sinotruk_Robot/docs/04_ARDUINO_FIRMWARE_PLAN.md) — ASCII serial protocol commands, state machine, LCD display, & heartbeat timeout rules.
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
git clone https://github.com/Nehimi/Sinotruk_Robot.git
cd Sinotruk_Robot/python_app

# Create virtual environment & install dependencies
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Running the Python Host Application
1. Connect the Arduino Uno to your computer via USB.
2. Power the ESP32-CAM and ensure it is connected to the same Wi-Fi network.
3. Update `ESP32_CAM_URL` and `SERIAL_PORT` in `python_app/app.py`.
4. Launch the application:
   ```bash
   python app.py
   ```
5. Open your browser and navigate to: `http://localhost:5000`

---

## 👥 Project Team & Credits

**Wachemo University**  
*College of Engineering and Technology — Department of Software Engineering*

- **Title:** SMART SINOTRUK AI DUMP TRUCK ROBOT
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
