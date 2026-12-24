# AI Patrol Robot React Frontend

A modern, responsive React + Vite + Tailwind CSS control dashboard for the AI-Powered Smart Security Surveillance & Patrol Robot.

## Features

- **Live YOLOv8 Object Detection Feed:** Streams processed MJPEG video from the Flask backend.
- **Robot D-Pad Controls:** Interactive mouse/touch buttons and keyboard shortcuts (`W/A/S/D` or Arrow keys) for manual navigation.
- **Sensor Telemetry:** Real-time ultrasonic distance gauge, human detection warnings, and voice recognition status.
- **Mode Switching:** Toggle instantly between `MANUAL` and `AUTO` patrolling modes.
- **Bucket/Servo Controls:** Raise and lower dump truck bucket mechanisms.

## Quick Start

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run Development Server:**
   ```bash
   npm run dev
   ```
   The app will run on `http://localhost:3000` and automatically proxy API requests and video streams to the Flask backend on `http://localhost:5000`.

3. **Build for Production:**
   ```bash
   npm run build
   ```
