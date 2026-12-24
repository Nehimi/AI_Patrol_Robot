"""
Smart AI Patrol Robot - Python Host Application
Features:
 - ESP32-CAM MJPEG Video Stream + Ultralytics YOLOv8 Object Detection
 - Voice Command Processing (SpeechRecognition + PyAudio)
 - USB PySerial Arduino Motor & Sensor Control
 - Flask Web Dashboard (REST API + Live MJPEG Video Feed)
 - Dead-Man Watchdog & Safety Rules
"""

import time
import threading
import json
import logging
from flask import Flask, render_template, Response, jsonify, request
from flask_cors import CORS
import cv2
import serial
import serial.tools.list_ports
from ultralytics import YOLO
import speech_recognition as sr

# ---------------------------------------------------------
# Configuration
# ---------------------------------------------------------
ESP32_CAM_URL = "http://192.168.1.50:81/stream"  # Update with your ESP32-CAM IP
SERIAL_PORT = "COM3"                              # Update with your Arduino COM port
BAUD_RATE = 9600
HEARTBEAT_INTERVAL = 0.3                          # Send heartbeat every 300ms
DEADMAN_TIMEOUT = 0.6                            # Stop if no drive cmd received within 600ms

# ---------------------------------------------------------
# Global System State
# ---------------------------------------------------------
system_state = {
    "mode": "MANUAL",               # MANUAL or AUTO
    "last_drive_cmd": "S",          # F, B, L, R, S
    "last_cmd_timestamp": time.time(),
    "distance": 999,                # Ultrasonic distance in cm
    "detections": [],               # YOLO detected object labels
    "person_detected": False,       # Human detection flag
    "arduino_connected": False,
    "camera_connected": False,
    "voice_status": "Idle",
    "last_voice_cmd": None
}

state_lock = threading.Lock()
ser = None

# Initialize Flask App
app = Flask(__name__)
CORS(app)

# Load YOLO Model (Nano version for fast performance)
print("[INFO] Loading YOLOv8 model...")
yolo_model = YOLO("yolov8n.pt")


# ---------------------------------------------------------
# Serial Communication Manager
# ---------------------------------------------------------
def connect_serial():
    global ser
    try:
        ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=0.1)
        time.sleep(2)  # Wait for Arduino reset
        with state_lock:
            system_state["arduino_connected"] = True
        print(f"[SUCCESS] Connected to Arduino on {SERIAL_PORT}")
    except Exception as e:
        print(f"[WARNING] Could not connect to Arduino on {SERIAL_PORT}: {e}")
        with state_lock:
            system_state["arduino_connected"] = False

def send_serial_command(cmd: str):
    global ser
    if ser and ser.is_open:
        try:
            ser.write(f"{cmd}\n".encode('utf-8'))
        except Exception as e:
            print(f"[ERROR] Serial write failed: {e}")

def heartbeat_and_deadman_thread():
    """Background thread sending heartbeats and checking dead-man switch."""
    while True:
        current_time = time.time()

        with state_lock:
            mode = system_state["mode"]
            last_cmd = system_state["last_drive_cmd"]
            last_time = system_state["last_cmd_timestamp"]
            person_seen = system_state["person_detected"]
            distance = system_state["distance"]

        # Send heartbeat to Arduino
        send_serial_command("H")

        # Supervised Autonomous Safety Rule
        if mode == "AUTO":
            if person_seen or distance < 20:
                print("[SAFETY] Obstacle/Person detected in AUTO mode! Stopping.")
                send_serial_command("S")
                with state_lock:
                    system_state["last_drive_cmd"] = "S"

        # Dead-Man Switch (Manual mode auto-stop if command turns stale)
        elif mode == "MANUAL" and last_cmd in ["F", "B", "L", "R"]:
            if (current_time - last_time) > DEADMAN_TIMEOUT:
                print("[DEAD-MAN] Control timeout expired. Stopping motors.")
                send_serial_command("S")
                with state_lock:
                    system_state["last_drive_cmd"] = "S"

        # Read Telemetry from Arduino if available
        if ser and ser.is_open and ser.in_waiting > 0:
            try:
                line = ser.readline().decode('utf-8').strip()
                if line.startswith("{") and line.endswith("}"):
                    data = json.loads(line)
                    with state_lock:
                        if "dist" in data:
                            system_state["distance"] = data["dist"]
            except Exception:
                pass

        time.sleep(HEARTBEAT_INTERVAL)


# ---------------------------------------------------------
# Voice Recognition Worker
# ---------------------------------------------------------
def voice_recognition_thread():
    recognizer = sr.Recognizer()
    recognizer.energy_threshold = 300
    recognizer.dynamic_energy_threshold = True

    try:
        mic = sr.Microphone()
        with mic as source:
            print("[INFO] Calibrating microphone for ambient noise...")
            recognizer.adjust_for_ambient_noise(source, duration=1)
            print("[INFO] Voice recognition ready.")

        while True:
            with mic as source:
                with state_lock:
                    system_state["voice_status"] = "Listening..."
                try:
                    audio = recognizer.listen(source, timeout=4, phrase_time_limit=3)
                    with state_lock:
                        system_state["voice_status"] = "Processing..."
                    text = recognizer.recognize_google(audio).lower()
                    print(f"[VOICE DETECTED]: '{text}'")

                    with state_lock:
                        system_state["last_voice_cmd"] = text

                    # Parse Voice Commands
                    execute_voice_command(text)

                except sr.WaitTimeoutError:
                    continue
                except sr.UnknownValueError:
                    with state_lock:
                        system_state["voice_status"] = "Unrecognized speech"
                except sr.RequestError as e:
                    print(f"[VOICE ERROR] Recognition request failed: {e}")
                    time.sleep(2)
    except Exception as e:
        print(f"[VOICE SETUP ERROR] Could not initialize microphone: {e}")
        with state_lock:
            system_state["voice_status"] = "Microphone Unavailable"

def execute_voice_command(text: str):
    cmd_to_send = None

    if "forward" in text or "move forward" in text or "go forward" in text:
        cmd_to_send = "F"
    elif "back" in text or "backward" in text or "reverse" in text:
        cmd_to_send = "B"
    elif "left" in text or "turn left" in text:
        cmd_to_send = "L"
    elif "right" in text or "turn right" in text:
        cmd_to_send = "R"
    elif "stop" in text or "halt" in text or "freeze" in text:
        cmd_to_send = "S"
    elif "bucket up" in text or "raise bucket" in text or "dump" in text:
        send_serial_command("U")
        return
    elif "bucket down" in text or "lower bucket" in text:
        send_serial_command("D")
        return
    elif "automatic" in text or "auto mode" in text:
        with state_lock:
            system_state["mode"] = "AUTO"
        send_serial_command("S")
        return
    elif "manual" in text or "manual mode" in text:
        with state_lock:
            system_state["mode"] = "MANUAL"
        send_serial_command("S")
        return

    if cmd_to_send:
        send_serial_command(cmd_to_send)
        with state_lock:
            system_state["last_drive_cmd"] = cmd_to_send
            system_state["last_cmd_timestamp"] = time.time()


# ---------------------------------------------------------
# OpenCV + YOLO Video Streaming Generator
# ---------------------------------------------------------
def generate_camera_frames():
    cap = cv2.VideoCapture(ESP32_CAM_URL)

    while True:
        success, frame = cap.read()
        if not success:
            with state_lock:
                system_state["camera_connected"] = False
            # Fallback frame on camera disconnect
            blank = cv2.Mat.zeros(480, 640, cv2.CV_8UC3)
            cv2.putText(blank, "ESP32-CAM Stream Offline", (120, 240),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)
            ret, buffer = cv2.imencode('.jpg', blank)
            yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
            time.sleep(1)
            cap = cv2.VideoCapture(ESP32_CAM_URL)
            continue

        with state_lock:
            system_state["camera_connected"] = True

        # Run YOLO Object Detection
        results = yolo_model(frame, verbose=False, conf=0.45)
        detected_names = []
        has_person = False

        for r in results:
            annotated_frame = r.plot()
            for box in r.boxes:
                cls_id = int(box.cls[0])
                class_name = yolo_model.names[cls_id]
                detected_names.append(class_name)
                if class_name == "person":
                    has_person = True

        with state_lock:
            system_state["detections"] = list(set(detected_names))
            system_state["person_detected"] = has_person

        # Encode frame for MJPEG stream
        ret, buffer = cv2.imencode('.jpg', annotated_frame)
        frame_bytes = buffer.tobytes()

        yield (b'--frame\r\nContent-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')


# ---------------------------------------------------------
# Flask Web Routes
# ---------------------------------------------------------
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/video_feed')
def video_feed():
    return Response(generate_camera_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/api/drive', methods=['POST'])
def api_drive():
    data = request.get_json(silent=True) or {}
    cmd = data.get("command", "S").upper()

    if cmd in ["F", "B", "L", "R", "S"]:
        send_serial_command(cmd)
        with state_lock:
            system_state["last_drive_cmd"] = cmd
            system_state["last_cmd_timestamp"] = time.time()
        return jsonify({"success": True, "command": cmd})
    return jsonify({"success": False, "error": "Invalid command"}), 400

@app.route('/api/mode', methods=['POST'])
def api_mode():
    data = request.get_json(silent=True) or {}
    mode = data.get("mode", "MANUAL").upper()

    if mode in ["MANUAL", "AUTO"]:
        send_serial_command("S")  # Stop robot first on mode change
        with state_lock:
            system_state["mode"] = mode
            system_state["last_drive_cmd"] = "S"
        return jsonify({"success": True, "mode": mode})
    return jsonify({"success": False, "error": "Invalid mode"}), 400

@app.route('/api/action', methods=['POST'])
def api_action():
    data = request.get_json(silent=True) or {}
    action = data.get("action", "").upper()

    if action == "SCAN":
        send_serial_command("C")
        return jsonify({"success": True, "action": "SCAN"})
    elif action == "PATROL":
        send_serial_command("P")
        return jsonify({"success": True, "action": "PATROL"})
    elif action == "CAM_LEFT":
        send_serial_command("V")
        return jsonify({"success": True, "action": "CAM_LEFT"})
    elif action == "CAM_RIGHT":
        send_serial_command("M")
        return jsonify({"success": True, "action": "CAM_RIGHT"})
    return jsonify({"success": False, "error": "Invalid action"}), 400

@app.route('/api/stop', methods=['POST'])
def api_stop():
    send_serial_command("S")
    with state_lock:
        system_state["last_drive_cmd"] = "S"
    return jsonify({"success": True, "status": "STOPPED"})

@app.route('/api/status', methods=['GET'])
def api_status():
    with state_lock:
        snapshot = dict(system_state)
    return jsonify(snapshot)


# ---------------------------------------------------------
# Main Execution Entry Point
# ---------------------------------------------------------
if __name__ == '__main__':
    print("==================================================")
    print(" SMART AI PATROL ROBOT - PYTHON HOST")
    print("==================================================")

    # 1. Connect Serial to Arduino
    connect_serial()

    # 2. Start Serial Heartbeat & Watchdog Thread
    t_heartbeat = threading.Thread(target=heartbeat_and_deadman_thread, daemon=True)
    t_heartbeat.start()

    # 3. Start Voice Recognition Thread
    t_voice = threading.Thread(target=voice_recognition_thread, daemon=True)
    t_voice.start()

    # 4. Start Flask Web Server
    print("[INFO] Starting Flask Server on http://0.0.0.0:5000 ...")
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
