
#include <Servo.h>
#include <LiquidCrystal.h>

// ==========================================
// AI SMART SECURITY SURVEILLANCE PATROL ROBOT
// Arduino UNO + L293D + 4 DC MOTORS
// ==========================================

// LCD 16x2
LiquidCrystal lcd(A0, A1, A2, A3, 12, 13);

// ULTRASONIC SENSOR
const int trigPin = 10;
const int echoPin = 11;

// SERVO MOTORS
Servo sensorServo;
Servo cameraServo;

const int sensorServoPin = 9;
const int cameraServoPin = 3;

// L293D MOTOR DRIVER
const int EN1 = 5;
const int IN1 = 7;
const int IN2 = 8;

const int EN2 = 6;
const int IN3 = 4;
const int IN4 = 2;

// SETTINGS
const int motorSpeed = 150;
const int safetyDistance = 20;

// SENSOR SERVO POSITIONS
const int sensorCenter = 90;
const int sensorLeft = 150;
const int sensorRight = 30;

// CAMERA SERVO POSITIONS
const int cameraCenter = 90;
const int cameraLeft = 45;
const int cameraRight = 135;

// ROBOT STATES
bool movingForward = false;
bool patrolActive = false;

unsigned long lastObstacleCheck = 0;
const unsigned long obstacleCheckInterval = 150;

unsigned long patrolStartTime = 0;
const unsigned long patrolDuration = 2000;

// ==========================================
// LCD DISPLAY
// ==========================================

void showMessage(const char* line1, const char* line2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1);
  lcd.setCursor(0, 1);
  lcd.print(line2);
}

// ==========================================
// MOTOR STOP
// ==========================================

void stopMotors() {
  movingForward = false;

  digitalWrite(IN1, LOW);
  digitalWrite(IN2, LOW);
  digitalWrite(IN3, LOW);
  digitalWrite(IN4, LOW);

  analogWrite(EN1, 0);
  analogWrite(EN2, 0);
}

// ==========================================
// MOVE FORWARD
// ==========================================

void moveForward() {
  long distance = getDistance();

  if (distance > 0 && distance <= safetyDistance) {
    stopMotors();
    patrolActive = false;

    showMessage("OBSTACLE FOUND", "MOVEMENT STOPPED");
    Serial.println("SAFETY STOP: OBSTACLE");

    return;
  }

  movingForward = true;

  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);

  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);

  analogWrite(EN1, motorSpeed);
  analogWrite(EN2, motorSpeed);

  showMessage("MOVING FORWARD", "ROBOT ACTIVE");
  Serial.println("Moving forward");
}

// ==========================================
// MOVE BACKWARD
// ==========================================

void moveBackward() {
  patrolActive = false;
  movingForward = false;

  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);

  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);

  analogWrite(EN1, motorSpeed);
  analogWrite(EN2, motorSpeed);

  showMessage("MOVING BACKWARD", "ROBOT ACTIVE");
  Serial.println("Moving backward");
}

// ==========================================
// TURN LEFT
// ==========================================

void turnLeft() {
  patrolActive = false;
  movingForward = false;

  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);

  digitalWrite(IN3, HIGH);
  digitalWrite(IN4, LOW);

  analogWrite(EN1, motorSpeed);
  analogWrite(EN2, motorSpeed);

  showMessage("TURNING LEFT", "ROBOT ACTIVE");
  Serial.println("Turning left");
}

// ==========================================
// TURN RIGHT
// ==========================================

void turnRight() {
  patrolActive = false;
  movingForward = false;

  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);

  digitalWrite(IN3, LOW);
  digitalWrite(IN4, HIGH);

  analogWrite(EN1, motorSpeed);
  analogWrite(EN2, motorSpeed);

  showMessage("TURNING RIGHT", "ROBOT ACTIVE");
  Serial.println("Turning right");
}

// ==========================================
// ULTRASONIC DISTANCE
// ==========================================

long getDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);

  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);

  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);

  if (duration == 0) {
    return -1;
  }

  return duration * 0.0343 / 2;
}

// ==========================================
// OBSTACLE MONITORING
// ==========================================

void checkObstacle() {
  if (!movingForward) return;

  if (millis() - lastObstacleCheck <
      obstacleCheckInterval) {
    return;
  }

  lastObstacleCheck = millis();

  long distance = getDistance();

  if (distance > 0 && distance <= safetyDistance) {
    stopMotors();
    patrolActive = false;

    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("OBSTACLE FOUND");

    lcd.setCursor(0, 1);
    lcd.print("DIST: ");
    lcd.print(distance);
    lcd.print(" cm");

    Serial.println("SAFETY STOP: OBSTACLE DETECTED");
  }
}

// ==========================================
// PRINT DISTANCE
// ==========================================

void printDistance(long distance) {
  if (distance < 0) {
    lcd.print("NA");
  } else {
    lcd.print(distance);
  }
}

// ==========================================
// ENVIRONMENTAL SCANNING
// SERVO 1 - PIN D9
// ==========================================

void scanSurroundings() {
  stopMotors();
  patrolActive = false;

  Serial.println("Scanning surroundings...");

  sensorServo.write(sensorLeft);
  delay(500);
  long leftDistance = getDistance();

  sensorServo.write(sensorCenter);
  delay(500);
  long centerDistance = getDistance();

  sensorServo.write(sensorRight);
  delay(500);
  long rightDistance = getDistance();

  sensorServo.write(sensorCenter);

  Serial.print("Left: ");
  Serial.println(leftDistance);

  Serial.print("Center: ");
  Serial.println(centerDistance);

  Serial.print("Right: ");
  Serial.println(rightDistance);

  lcd.clear();

  lcd.setCursor(0, 0);
  lcd.print("L:");
  printDistance(leftDistance);

  lcd.print(" C:");
  printDistance(centerDistance);

  lcd.setCursor(0, 1);
  lcd.print("R:");
  printDistance(rightDistance);

  delay(2000);

  showMessage("PATROL ROBOT", "SYSTEM READY");
}

// ==========================================
// CAMERA POSITIONING
// SERVO 2 - PIN D3
// ==========================================

void cameraPosition(int angle) {
  stopMotors();
  patrolActive = false;

  cameraServo.write(angle);

  showMessage("CAMERA POSITION", "UPDATED");

  Serial.print("Camera angle: ");
  Serial.println(angle);
}

// ==========================================
// SUPERVISED PATROL MODE
// ==========================================

void startPatrol() {
  patrolActive = true;
  patrolStartTime = millis();

  Serial.println("Supervised patrol started");

  moveForward();

  if (!movingForward) {
    patrolActive = false;
    return;
  }

  showMessage("PATROL MODE", "MOVING FORWARD");
}

void updatePatrol() {
  if (!patrolActive) return;

  if (!movingForward) {
    patrolActive = false;
    return;
  }

  if (millis() - patrolStartTime >= patrolDuration) {
    stopMotors();
    patrolActive = false;

    showMessage("PATROL PAUSED", "SCANNING AREA");

    Serial.println("Patrol movement completed");

    scanSurroundings();
  }
}

// ==========================================
// SETUP
// ==========================================

void setup() {
  Serial.begin(9600);

  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);

  pinMode(EN1, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);

  pinMode(EN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);

  sensorServo.attach(sensorServoPin);
  cameraServo.attach(cameraServoPin);

  sensorServo.write(sensorCenter);
  cameraServo.write(cameraCenter);

  lcd.begin(16, 2);

  stopMotors();

  showMessage("PATROL ROBOT", "STARTING...");
  delay(1500);

  showMessage("PATROL ROBOT", "SYSTEM READY");

  Serial.println("==============================");
  Serial.println("AI SMART SECURITY PATROL ROBOT");
  Serial.println("==============================");

  Serial.println("F = Forward");
  Serial.println("B = Backward");
  Serial.println("L = Turn Left");
  Serial.println("R = Turn Right");
  Serial.println("S = Stop");
  Serial.println("C = Scan Surroundings");
  Serial.println("P = Supervised Patrol");

  Serial.println("V = Camera Left");
  Serial.println("N = Camera Center");
  Serial.println("M = Camera Right");

  Serial.println("==============================");
}

// ==========================================
// MAIN LOOP
// ==========================================

void loop() {

  if (Serial.available() > 0) {
    char command = toupper(Serial.read());

    switch (command) {

      case 'F':
        patrolActive = false;
            moveForward();
            break;

      case 'B':
        moveBackward();
            break;

      case 'L':
        turnLeft();
            break;

      case 'R':
        turnRight();
            break;

      case 'S':
        patrolActive = false;
            stopMotors();

            showMessage("PATROL ROBOT", "STOPPED");
            Serial.println("Robot stopped");
            break;

      case 'C':
        scanSurroundings();
            break;

      case 'P':
        startPatrol();
            break;

      case 'V':
        cameraPosition(cameraLeft);
            break;

      case 'N':
        cameraPosition(cameraCenter);
            break;

      case 'M':
        cameraPosition(cameraRight);
            break;

      case '\n':
      case '\r':
        break;

      default:
        break;
    }
  }

  checkObstacle();
  updatePatrol();
}
