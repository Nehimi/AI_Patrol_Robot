# 🔌 Hardware Wiring & Schematic Plan

## 1. Master Arduino Uno Pin Allocation

| Arduino Pin | Connected Module / Component | Signal Description | Electrical Type |
| :---: | :--- | :--- | :--- |
| **`D2`** | Motor Driver Channel B | IN4 (Right motor direction) | Digital Output |
| **`D3`** | Servo Motor 2 | Syringe Linkage Bucket Control | PWM Output |
| **`D4`** | Motor Driver Channel B | IN3 (Right motor direction) | Digital Output |
| **`D5`** | Motor Driver Channel A | ENA (Left motor speed PWM) | PWM Output |
| **`D6`** | Motor Driver Channel B | ENB (Right motor speed PWM) | PWM Output |
| **`D7`** | Motor Driver Channel A | IN1 (Left motor direction) | Digital Output |
| **`D8`** | Motor Driver Channel A | IN2 (Left motor direction) | Digital Output |
| **`D9`** | Servo Motor 1 | Ultrasonic Panning Scan | PWM Output |
| **`D10`** | HC-SR04 Ultrasonic Sensor | TRIG (Trigger pulse) | Digital Output |
| **`D11`** | HC-SR04 Ultrasonic Sensor | ECHO (Echo input) | Digital Input |
| **`D12`** | 16x2 Parallel LCD | Data Pin D6 | Digital Output |
| **`D13`** | 16x2 Parallel LCD | Data Pin D7 | Digital Output |
| **`A0`** | 16x2 Parallel LCD | RS (Register Select) | Digital Output |
| **`A1`** | 16x2 Parallel LCD | Enable (E) | Digital Output |
| **`A2`** | 16x2 Parallel LCD | Data Pin D4 | Digital Output |
| **`A3`** | 16x2 Parallel LCD | Data Pin D5 | Digital Output |
| **`USB`** | Host Computer | PySerial Communication | 115200 Baud |

---

## 2. Motor Driver Wiring (L293D / Dual H-Bridge)

- **Left Motor Pair:** Wired in parallel to Output Channel A (L293D Pins 3 & 6).
- **Right Motor Pair:** Wired in parallel to Output Channel B (L293D Pins 11 & 14).
- **Enable Pins (ENA / ENB):** Connected to Arduino D5 & D6 for PWM speed control.
- **Direction Pins (IN1–IN4):** Connected to D7, D8, D4, D2 to toggle forward/reverse rotation.

---

## 3. LCD & Sensor Wiring

### 16x2 Parallel LCD Setup
- `VSS` -> GND
- `VDD` -> 5V Logic
- `VO` -> Potentiometer center wiper pin (contrast adjustment)
- `RS` -> Arduino `A0`
- `RW` -> GND
- `E` -> Arduino `A1`
- `D4`, `D5`, `D6`, `D7` -> Arduino `A2`, `A3`, `D12`, `D13`
- `A` (Backlight +) -> 5V via 220Ω resistor
- `K` (Backlight -) -> GND

### HC-SR04 Ultrasonic Distance Sensor
- `VCC` -> 5V
- `GND` -[06_TESTING_SAFETY_PLAN.md](06_TESTING_SAFETY_PLAN.md)> Common Ground
- `TRIG` -> Arduino `D10`
- `ECHO` -> Arduino `D11`

---

## 4. Power Supply & Grounding Guidelines

1. **Common Ground Rule:** All ground lines (Arduino GND, Motor Driver GND, Servo Supply GND, ESP32-CAM GND) **MUST** be connected together to provide a single voltage reference.
2. **Isolated Motor Power:** DC gearmotors must be powered from a dedicated motor battery pack (e.g., 7.4V Li-Ion or 6V AA pack). Do **NOT** power motors from the Arduino 5V header.
3. **Isolated Servo Power:** Servos must receive power from a regulated supply capable of handling peak stall currents.
