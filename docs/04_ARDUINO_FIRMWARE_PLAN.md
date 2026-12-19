# ⚡ Arduino Firmware & Serial Protocol Plan

## 1. Firmware Overview
The Arduino Uno acts as the low-level real-time hardware controller. It handles motor H-bridge driving, HC-SR04 distance measurement, LCD status display updates, servo positioning, and USB serial command parsing at **115200 baud**.

---

## 2. Command Protocol Specification

| ASCII Command | Meaning | Executed Action |
| :---: | :--- | :--- |
| **`F`** | Drive Forward | Left & Right motor pairs set to forward |
| **`B`** | Drive Backward | Left & Right motor pairs set to reverse |
| **`L`** | Turn Left | Left motor pair reverse, Right motor pair forward |
| **`R`** | Turn Right | Left motor pair forward, Right motor pair reverse |
| **`S`** | Stop Motors | All motor outputs set to LOW |
| **`U`** | Bucket Up | Servo 2 rotates to extend syringe linkage |
| **`D`** | Bucket Down | Servo 2 rotates to retract syringe linkage |
| **`C`** | Sensor Scan | Servo 1 scans Left (45°), Center (90°), Right (135°) |
| **`H`** | Heartbeat | Resets internal safety timer |

---

## 3. Safety Watchdog Logic
- **Heartbeat Timer:** The Arduino maintains an internal timer variable `lastHeartbeat`.
- **Auto-Stop Timeout:** If no `H` command is received for **1000ms**, the Arduino automatically cuts power to all drive motors to prevent runaway motion if serial connection drops.
- **Obstacle Lockout:** If HC-SR04 measures a distance **< 15 cm**, forward driving (`F`) is disabled locally on the Arduino regardless of serial commands.

---

## 4. LCD Status Display Layout
The 16x2 LCD displays continuous system telemetry:

```
Row 0: MODE: MANUAL     
Row 1: DIST: 32cm ST:OK 
```
