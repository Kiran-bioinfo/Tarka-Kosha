# TARKAKOSHA (ತರ್ಕಕೋಶ)

**Real-World Interactive Mathematics + IoT Exhibition Platform (Class 1–12)**

TARKAKOSHA is an interactive Math + IoT learning and exhibition platform that combines an **Arduino Uno hardware unit** (4×4 keypad, 16×2 I2C LCD, and buzzer) with a **60fps HTML5 Canvas exhibition display**, **Admin control panel**, and **QR-based phone multiplayer arena**.

---

## Features

- **Solo Mode (Class 1–12 · Easy / Medium / Hard):**
  - **216 curated scenario-based math problems** (6 distinct questions per Class 1–12 and **Easy / Medium / Hard** level) with strict difficulty isolation and anti-repeat session rotation.
  - **45 bespoke 60fps 2D Canvas animations** matched to each question (e.g., `STALL`, `BUS`, `CRICKET`, `SUBMARINE`, `KITE`, `DRUM`, `ROCKET`, `ICECUBE`, `COINS`, `BALLOONS`, `ELEVATOR`, `THERMO`, `CIRCLE`, `GRAPH`, and more) with animated 2D characters.
  - Works with the physical Arduino 4×4 keypad + 16×2 LCD, or standalone on a laptop.
- **Admin Control Panel (`/admin`):**
  - **Hardware:** Rescan/reconnect Arduino USB, test buzzer, push custom 16×2 LCD messages, and view live serial logs.
  - **Software:** Switch display modes remotely and add custom questions with **Class**, **Level**, and **45 Scene** options to `tarkakosha_bank.json`.
- **Phone Multiplayer Arena (`/play` via QR Code):**
  - Up to 8 phones can join over local Wi-Fi.
  - 3 live multiplayer games: **Coordinate Cannon**, **Bomb Tug-of-War**, and **Equation Jenga**.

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
├── v2/
│   ├── server.py                     # FastAPI + WebSocket server (/, /admin, /play)
│   ├── arduino_bridge.py             # pyserial bridge + live serial log
│   ├── game_engine.py                # Solo (Class 1-12, Easy/Medium/Hard) + 3-Game Arena logic
│   ├── requirements.txt              # v2 Python dependencies
│   └── static/                       # HTML5 Canvas display, Admin UI, Phone controller
├── firmware/
│   └── tarkakosha_uno/
│       └── tarkakosha_uno.ino        # Arduino Uno firmware
├── tarkakosha_v1.py                  # Legacy Pygame v1 baseline
├── tarkakosha_bank.json              # Shared question bank (Classes 1–12)
└── README.md
```

---

## Setup & Running (v2)

1. **Upload Arduino Firmware:**
   - Open `firmware/tarkakosha_uno/tarkakosha_uno.ino` in the Arduino IDE and upload it to your Arduino Uno.

2. **Install Python Dependencies:**
   ```powershell
   pip install -r v2/requirements.txt
   ```

3. **Start the Server:**
   ```powershell
   python -m uvicorn v2.server:app --host 0.0.0.0 --port 8081
   ```

4. **Open in Browser:**
   - **Exhibition Display (press `F11` for Fullscreen):** `http://localhost:8081`
   - **Admin Panel:** `http://localhost:8081/admin`
   - **Phone Controller:** `http://localhost:8081/play`
