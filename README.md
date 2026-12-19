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
    subgraph Inputs & Interfaces
        CAM[ESP32-CAM Stream\nhttp://ESP32_IP:81/stream]
        MIC[Computer Microphone]
        WEB[Browser Dashboard / Phone]
    end

    subgraph Host Computer (Python Application)
        YOLO[OpenCV + YOLOv8\nObject Recognition]
        VOICE[SpeechRecognition\nVoice Command Processor]
        FLASK[Flask Web Server\nPort 5000]
        STATE[Central System Logic & Watchdog]
    end

    subgraph Robot Hardware
        ARDUINO[Arduino Uno Controller]
        MOTORS[4x DC Gearmotors + H-Bridge]
        SERVO1[Servo 1: Ultrasonic Scan]
        SERVO2[Servo 2: Syringe Bucket Lift]
        LCD[16x2 LCD Display]
        HCSR04[HC-SR04 Ultrasonic Sensor]
    end

    CAM -->|MJPEG Feed| YOLO
    MIC -->|Audio Stream| VOICE
    WEB -->|HTTP Requests| FLASK
    
    YOLO --> STATE
    VOICE --> STATE
    FLASK --> STATE

    STATE -->|USB Serial @ 115200 Baud| ARDUINO
    ARDUINO --> MOTORS
    ARDUINO --> SERVO1
    ARDUINO --> SERVO2
    ARDUINO --> LCD
    HCSR04 --> ARDUINO
    ARDUINO -->|Telemetry JSON| STATE
```

---

## 🛠 Hardware Wiring Overview

| Component | Arduino Pin | Purpose |
| :--- | :--- | :--- |
| **Motor Driver (ENA / ENB)** | `D5` (PWM), `D6` (PWM) | Left & Right Motor Pair Speed Control |
| **Motor Driver (IN1–IN4)** | `D7`, `D8`, `D4`, `D2` | Left & Right Motor Direction Controls |
| **Servo 1** | `D9` | Ultrasonic Sensor Panning |
| **Servo 2** | `D3` | Syringe Linkage Bucket Elevation |
| **HC-SR04 Ultrasonic** | `D10` (Trig), `D11` (Echo) | Distance Measurement |
| **16x2 LCD Display** | `A0` (RS), `A1` (EN), `A2`–`D13` (D4–D7) | Local Robot Status & Telemetry |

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
