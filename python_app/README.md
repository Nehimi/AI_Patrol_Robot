# Smart Sinotruk AI Dump Truck Robot - Python Controller

This directory contains the Python software application for the **Smart Sinotruk AI Dump Truck Robot**.

## Features
- 🎥 **Live Camera & YOLO AI Object Detection:** Processes ESP32-CAM video stream and draws detection boxes.
- 🎙 **Voice Command Recognition:** Microphone-based speech control for movement, mode toggle, and bucket elevation.
- 🔌 **PySerial Arduino Integration:** Fast, reliable USB communication with heartbeat safety watchdog.
- 🌐 **Flask Web Dashboard:** Real-time web panel for driving, status monitoring, and mode switching.

## Getting Started

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Settings in `app.py`:**
   - Set `ESP32_CAM_URL` to your camera IP (e.g., `http://192.168.1.50:81/stream`).
   - Set `SERIAL_PORT` to your Arduino COM port (e.g., `COM3` or `/dev/ttyUSB0`).

3. **Run the App:**
   ```bash
   python app.py
   ```

4. **Access Web Control:**
   Open browser at `http://localhost:5000` or `http://<YOUR_COMPUTER_IP>:5000` from any device on the network.
