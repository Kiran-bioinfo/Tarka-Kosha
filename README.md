# TARKAKOSHA (ತರ್ಕಕೋಶ)

**Real-World Interactive Mathematics + IoT Exhibition Platform (Class 1–12)**

TARKAKOSHA is an interactive Math + IoT learning and exhibition platform that combines an **Arduino Uno hardware unit** (4×4 keypad, 16×2 I2C LCD, and buzzer) with a **Python exhibition display** and **QR-based phone multiplayer arena**.

---

## Features

- **Solo Mode (Class 1–12):**
  - Curriculum-mapped math problems from Class 1 to Class 12.
  - 5 live visual scenarios: **Shop**, **Water Tank**, **Cricket**, **Train**, and **Rocket**.
  - Works with the physical Arduino 4×4 keypad + 16×2 LCD, or in offline preview mode on a laptop.
- **Phone Multiplayer Arena (QR Code):**
  - Up to 8 phones can join over local Wi-Fi by scanning the on-screen QR code.
  - 3 live multiplayer games:
    1. **Coordinate Cannon** — Solve equations to hit the Golden Chest or freeze an opponent's shield.
    2. **Bomb Tug-of-War** — Team Cyan vs. Team Gold rapid math battle.
    3. **Equation Jenga** — 10-second turn-based tower balancing using multiples of 10 and prime numbers.
- **Question Editor & Leaderboard:**
  - Add custom questions per class (`tarkakosha_bank.json`).
  - Track daily exhibition high scores across Junior (1–4), Middle (5–8), and Senior (9–12) bands (`tarkakosha_scores.json`).

---

## Hardware Components

- **Arduino Uno**
- **16×2 LCD with I2C Backpack (HW-61)**
- **4×4 Matrix Membrane Keypad**
- **Active/Passive Buzzer**

---

## Project Structure

```text
TARKAKOSHA/
├── tarkakosha_v1.py                  # Main Python application (Pygame UI + HTTP Arena + Serial Bridge)
├── requirements.txt                  # Python dependencies
├── firmware/
│   └── tarkakosha_uno/
│       └── tarkakosha_uno.ino        # Arduino Uno firmware
└── README.md
```

---

## Setup & Running

1. **Upload Arduino Firmware:**
   - Open `firmware/tarkakosha_uno/tarkakosha_uno.ino` in the Arduino IDE and upload it to your Arduino Uno.

2. **Install Python Dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```
   *(Note: If you are on Python 3.15+ without prebuilt `pygame` wheels, use Python 3.12/3.13 or `pip install pygame-ce pyserial qrcode[pil]`.)*

3. **Run the Application:**
   ```powershell
   python tarkakosha_v1.py
   ```
