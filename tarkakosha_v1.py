"""
TARKAKOSHA (ತರ್ಕಕೋಶ) v1 — Baseline Exhibition Edition (#0D121E)
"""

import os
import sys
import json
import math
import time
import array
import random
import socket
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
import pygame

try:
    import serial
    import serial.tools.list_ports
    HAS_SERIAL = True
except ImportError:
    HAS_SERIAL = False

try:
    import qrcode
    HAS_QRCODE = True
except ImportError:
    HAS_QRCODE = False

WIDTH, HEIGHT = 1360, 780
FPS = 60
HTTP_PORT = 8080

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BANK_FILE = os.path.join(BASE_DIR, "tarkakosha_bank.json")
SCORES_FILE = os.path.join(BASE_DIR, "tarkakosha_scores.json")

BG_DARK = (13, 18, 30)
HEADER_BG = (18, 25, 42)
CARD_BG = (22, 30, 48)
INNER_BG = (15, 21, 35)
BORDER_DARK = (52, 68, 102)

TEXT_MAIN = (241, 245, 249)
TEXT_MUTED = (148, 163, 184)

ACCENT_GOLD = (245, 192, 66)
ACCENT_CYAN = (56, 189, 248)
ACCENT_BLUE = (59, 130, 246)
ACCENT_GREEN = (34, 197, 94)
ACCENT_RED = (239, 68, 68)
ACCENT_PURPLE = (168, 85, 247)

CLASS_TOPICS = {
    1: "Counting, Add/Sub to 20, Shapes",
    2: "2-Digit Add/Sub, Doubles, Grouping",
    3: "Multiplication Tables, Money, Time",
    4: "Division, Perimeter, Basic Fractions",
    5: "Fractions, Decimals, Area & Volume",
    6: "Percentages, Ratios, Averages, Units",
    7: "Integers, Profit/Loss %, Linear Eq.",
    8: "Ratios, Rates, Two-Step Algebra",
    9: "Polynomials, Simple Interest, Mensuration",
    10: "Quadratics, Pythagoras, Mean/Stats",
    11: "Sequences (AP), Combinatorics (nCr)",
    12: "Calculus Rates (dV/dt), 1729 Number Theory",
}

DEFAULT_CUSTOM_BANK = [
    {
        "class": 1,
        "scene": "SHOP",
        "pa": 15,
        "pb": 5,
        "answer": 20,
        "text": "Shop: Basket has 15 mangoes. Farmer adds 5 more. Total mangoes?",
        "hint": "Add 15 + 5.",
        "why": "15 + 5 = 20 mangoes."
    },
    {
        "class": 3,
        "scene": "CRICKET",
        "pa": 12,
        "pb": 4,
        "answer": 48,
        "text": "Cricket: 12 boundaries of 4 runs each. Total runs from boundaries?",
        "hint": "Multiply 12 x 4.",
        "why": "12 x 4 = 48 runs."
    },
    {
        "class": 5,
        "scene": "TANK",
        "pa": 80,
        "pb": 5,
        "answer": 16,
        "text": "Tank: 80 liters of water divided equally into 5 tanks. Liters per tank?",
        "hint": "Divide 80 by 5.",
        "why": "80 / 5 = 16 liters per tank."
    },
    {
        "class": 8,
        "scene": "TRAIN",
        "pa": 60,
        "pb": 3,
        "answer": 180,
        "text": "Train: Moving at 60 km/h for 3 hours. Total distance covered in km?",
        "hint": "Multiply speed 60 by time 3.",
        "why": "60 x 3 = 180 km."
    },
    {
        "class": 12,
        "scene": "ROCKET",
        "pa": 12,
        "pb": 10,
        "answer": 1729,
        "text": "Rocket: Smallest number expressible as sum of two cubes in two ways (1^3 + 12^3)?",
        "hint": "Compute 1 + 1728 (also 9^3 + 10^3).",
        "why": "1729 is the Hardy-Ramanujan Taxicab Number."
    }
]

DEFAULT_LEADERBOARD = {
    "Junior (1-4)": [
        {"name": "AAR", "cls": 3, "score": 95},
        {"name": "DIY", "cls": 4, "score": 80},
        {"name": "KAV", "cls": 2, "score": 65},
    ],
    "Middle (5-8)": [
        {"name": "VSM", "cls": 7, "score": 120},
        {"name": "PRN", "cls": 8, "score": 100},
        {"name": "SID", "cls": 6, "score": 85},
    ],
    "Senior (9-12)": [
        {"name": "RAM", "cls": 12, "score": 145},
        {"name": "ANJ", "cls": 11, "score": 125},
        {"name": "ROH", "cls": 10, "score": 105},
    ]
}


def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(math.isqrt(n)) + 1):
        if n % i == 0:
            return False
    return True


def gen_rapid_math(cls):
    band = (cls - 1) // 2
    if band == 0:
        a, b = random.randint(2, 12), random.randint(2, 10)
        return f"{a} + {b} = ?", a + b
    elif band == 1:
        a, b = random.randint(3, 12), random.randint(3, 12)
        return f"{a} x {b} = ?", a * b
    elif band == 2:
        a = random.randint(2, 9) * 10
        return f"25% of {a * 4} = ?", a
    elif band == 3:
        x = random.randint(3, 12)
        a = random.randint(2, 6)
        b = random.randint(1, 9)
        return f"{a}x + {b} = {a * x + b} -> x = ?", x
    elif band == 4:
        a = random.randint(6, 15)
        return f"{a}^2 - {a} = ?", a * a - a
    else:
        a = random.randint(2, 6)
        return f"d/dx({a}x^3) at x=2 -> ?", 3 * a * 4


MOBILE_CLIENT_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>TARKAKOSHA Controller</title>
<style>
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  body { margin: 0; background: #0d121e; color: #f1f5f9; display: flex; flex-direction: column; min-height: 100vh; padding: 12px; }
  .hdr { display: flex; justify-content: space-between; align-items: center; background: #161e30; padding: 12px 16px; border-radius: 14px; border: 1px solid #344466; margin-bottom: 10px; }
  .title { font-weight: 800; color: #f5c042; font-size: 16px; }
  .badge { background: #0f1523; color: #38bdf8; padding: 5px 12px; border-radius: 20px; font-size: 13px; font-weight: 800; border: 1px solid #38bdf8; }
  .card { background: #161e30; border: 1px solid #344466; border-radius: 16px; padding: 14px; margin-bottom: 10px; }
  input[type=text] { width: 100%; padding: 14px; font-size: 18px; border-radius: 10px; border: 2px solid #38bdf8; background: #0f1523; color: #ffffff; margin: 10px 0; text-transform: uppercase; }
  .btn-join { width: 100%; padding: 15px; font-size: 18px; font-weight: 800; border: none; border-radius: 12px; background: #22c55e; color: #052e16; cursor: pointer; }
  .q-box { font-size: 17px; line-height: 1.35; font-weight: 700; color: #f8fafc; }
  .sub-box { font-size: 14px; color: #f5c042; margin-top: 6px; font-weight: 700; }
  .ans-disp { background: #0f1523; border: 2px solid #22c55e; border-radius: 12px; padding: 10px; text-align: center; font-size: 28px; font-weight: 800; color: #22c55e; letter-spacing: 2px; margin: 8px 0; }
  .action-row { display: flex; gap: 8px; margin-bottom: 8px; }
  .act-btn { flex: 1; padding: 12px 6px; border: none; border-radius: 10px; font-weight: 800; font-size: 14px; cursor: pointer; }
  .btn-chest { background: #f5c042; color: #0d121e; }
  .btn-shield { background: #38bdf8; color: #0d121e; }
  .btn-stack { background: #22c55e; color: #052e16; }
  .btn-pull { background: #a855f7; color: #ffffff; }
  .pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: auto; }
  .key { background: #1e293b; border: 1px solid #344466; color: #f1f5f9; font-size: 23px; font-weight: 700; padding: 14px 0; border-radius: 12px; text-align: center; user-select: none; }
  .key:active { background: #38bdf8; color: #0d121e; }
  .key-clr { background: #3b1c26; border-color: #ef4444; color: #fca5a5; font-size: 16px; }
  .key-sub { background: #14532d; border-color: #22c55e; color: #86efac; font-size: 16px; }
  .status-msg { text-align: center; font-weight: 700; font-size: 14px; color: #f5c042; min-height: 20px; margin-top: 4px; }
  .frozen { background: #0c4a6e !important; border-color: #38bdf8 !important; }
</style>
</head>
<body>
  <div class="hdr">
    <div class="title">TARKAKOSHA ARENA</div>
    <div class="badge" id="scoreBadge">0 PTS</div>
  </div>

  <div id="joinView" class="card">
    <div style="font-size:18px;font-weight:800;color:#38bdf8;">Join Phone Multiplayer Arena</div>
    <div style="font-size:14px;color:#94a3b8;margin-top:4px;">Enter your name to connect to the live exhibition screen:</div>
    <input type="text" id="playerName" maxlength="10" placeholder="YOUR NAME (e.g. ROHAN)">
    <button class="btn-join" onclick="joinGame()">JOIN ARENA</button>
  </div>

  <div id="playView" style="display:none; flex-direction:column; flex:1;">
    <div class="card" id="mainCard">
      <div style="display:flex;justify-content:space-between;font-size:12px;color:#38bdf8;font-weight:800;margin-bottom:6px;">
        <span id="modeTag">LOBBY</span>
        <span id="teamTag">READY</span>
      </div>
      <div class="q-box" id="qText">Waiting for host to launch one of the 3 arena games...</div>
      <div class="sub-box" id="subText"></div>
      <div class="ans-disp" id="ansBox">[ _ ]</div>

      <div id="cannonBtns" class="action-row" style="display:none;">
        <button class="act-btn btn-chest" onclick="fireCannon('CHEST')">FIRE CHEST (+40)</button>
        <button class="act-btn btn-shield" onclick="fireCannon('SHIELD')">FREEZE OPPONENT (5s)</button>
      </div>

      <div id="jengaBtns" class="action-row" style="display:none;">
        <button class="act-btn btn-stack" onclick="playJenga('STACK')">STACK BLOCK (+)</button>
        <button class="act-btn btn-pull" onclick="playJenga('PULL')">PULL BLOCK (-)</button>
      </div>

      <div class="status-msg" id="statusMsg"></div>
    </div>

    <div class="pad">
      <div class="key" onclick="tap('1')">1</div>
      <div class="key" onclick="tap('2')">2</div>
      <div class="key" onclick="tap('3')">3</div>
      <div class="key" onclick="tap('4')">4</div>
      <div class="key" onclick="tap('5')">5</div>
      <div class="key" onclick="tap('6')">6</div>
      <div class="key" onclick="tap('7')">7</div>
      <div class="key" onclick="tap('8')">8</div>
      <div class="key" onclick="tap('9')">9</div>
      <div class="key key-clr" onclick="clr()">CLEAR</div>
      <div class="key" onclick="tap('0')">0</div>
      <div class="key key-sub" id="subKey" onclick="submitDefault()">FIRE / GO</div>
    </div>
  </div>

<script>
  let pid = localStorage.getItem('tk_pid') || ('P' + Math.floor(1000 + Math.random()*9000));
  localStorage.setItem('tk_pid', pid);
  let curAns = '';
  let lastQKey = '';
  let curMode = 'LOBBY';

  async function joinGame() {
    let name = document.getElementById('playerName').value.trim() || 'PLAYER';
    await fetch('/api/join?pid=' + encodeURIComponent(pid) + '&name=' + encodeURIComponent(name));
    document.getElementById('joinView').style.display = 'none';
    document.getElementById('playView').style.display = 'flex';
    pollState();
  }

  function tap(d) {
    if (curAns.length < 6) { curAns += d; renderAns(); }
  }
  function clr() { curAns = ''; renderAns(); }
  function renderAns() {
    document.getElementById('ansBox').innerText = '[ ' + (curAns || '_') + ' ]';
  }

  async function submitDefault() {
    if (!curAns) return;
    if (curMode === 'CANNON') return fireCannon('CHEST');
    if (curMode === 'JENGA') return playJenga('STACK');
    let res = await fetch('/api/action?pid=' + encodeURIComponent(pid) + '&act=TUG&val=' + encodeURIComponent(curAns));
    let data = await res.json();
    document.getElementById('statusMsg').innerText = data.msg || '';
    if (data.clear) { curAns = ''; renderAns(); }
  }

  async function fireCannon(target) {
    if (!curAns) return;
    let res = await fetch('/api/action?pid=' + encodeURIComponent(pid) + '&act=' + target + '&val=' + encodeURIComponent(curAns));
    let data = await res.json();
    document.getElementById('statusMsg').innerText = data.msg || '';
    if (data.clear) { curAns = ''; renderAns(); }
  }

  async function playJenga(op) {
    if (!curAns) return;
    let res = await fetch('/api/action?pid=' + encodeURIComponent(pid) + '&act=' + op + '&val=' + encodeURIComponent(curAns));
    let data = await res.json();
    document.getElementById('statusMsg').innerText = data.msg || '';
    if (data.clear) { curAns = ''; renderAns(); }
  }

  async function pollState() {
    try {
      let res = await fetch('/api/state?pid=' + encodeURIComponent(pid));
      let st = await res.json();
      curMode = st.mode;
      if (st.qkey !== lastQKey) {
        lastQKey = st.qkey;
        curAns = '';
        renderAns();
        document.getElementById('statusMsg').innerText = '';
      }
      document.getElementById('scoreBadge').innerText = st.score + ' PTS';
      document.getElementById('modeTag').innerText = st.mode_label;
      document.getElementById('teamTag').innerText = st.team_label;
      document.getElementById('qText').innerText = st.qtext;
      document.getElementById('subText').innerText = st.subtext || '';

      document.getElementById('cannonBtns').style.display = (st.mode === 'CANNON') ? 'flex' : 'none';
      document.getElementById('jengaBtns').style.display = (st.mode === 'JENGA') ? 'flex' : 'none';
      document.getElementById('subKey').style.display = (st.mode === 'TUGOFWAR') ? 'block' : 'none';

      let card = document.getElementById('mainCard');
      if (st.frozen) {
        card.classList.add('frozen');
        document.getElementById('statusMsg').innerText = 'SHIELD FROZEN! Wait ' + st.freeze_rem + 's...';
      } else {
        card.classList.remove('frozen');
      }
    } catch (e) {}
    setTimeout(pollState, 400);
  }
</script>
</body>
</html>
"""


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class ThreeGameArenaHub:
    def __init__(self, sfx_callback):
        self.lock = threading.Lock()
        self.sfx_callback = sfx_callback
        self.players = {}
        self.mode = "LOBBY"
        self.cls = 7
        self.server = None
        self.url = f"http://{get_local_ip()}:{HTTP_PORT}"

        self.cannon_chest_q = "Chest Target: 12 + 15 = ?"
        self.cannon_chest_ans = 27
        self.cannon_shield_q = "Shield Lock: 6 x 7 = ?"
        self.cannon_shield_ans = 42
        self.cannon_round = 1
        self.cannon_shots = []

        self.rope_pos = 0.0
        self.tug_winner = ""
        self.tug_last_tick = 0.0

        self.jenga_blocks = [12, 8, 15, 7, 10, 14, 9, 5]
        self.jenga_rule_type = "MULT10"
        self.jenga_turn_idx = 0
        self.jenga_turn_start = time.time()
        self.jenga_collapsed = False
        self.jenga_collapse_time = 0.0
        self.jenga_loser = ""
        self.jenga_last_move = "Pull or stack a block to hit a Multiple of 10!"

    def start_server(self):
        if self.server is not None:
            return
        hub = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format, *args):
                pass

            def _send_json(self, obj):
                data = json.dumps(obj).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def do_GET(self):
                parsed = urlparse(self.path)
                qs = parse_qs(parsed.query)
                pid = qs.get("pid", ["ANON"])[0][:12]

                if parsed.path == "/":
                    html = MOBILE_CLIENT_HTML.encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(html)))
                    self.end_headers()
                    self.wfile.write(html)
                elif parsed.path == "/api/join":
                    name = qs.get("name", ["PLAYER"])[0].strip().upper()[:10] or "PLAYER"
                    hub.register_player(pid, name)
                    self._send_json({"ok": True})
                elif parsed.path == "/api/action":
                    act = qs.get("act", [""])[0]
                    val = qs.get("val", [""])[0]
                    self._send_json(hub.handle_action(pid, act, val))
                elif parsed.path == "/api/state":
                    self._send_json(hub.get_client_state(pid))
                else:
                    self.send_response(404)
                    self.end_headers()

        try:
            self.server = ThreadingHTTPServer(("0.0.0.0", HTTP_PORT), Handler)
            t = threading.Thread(target=self.server.serve_forever, daemon=True)
            t.start()
        except Exception:
            self.server = None

    def register_player(self, pid, name):
        with self.lock:
            if pid not in self.players:
                if len(self.players) >= 8:
                    return
                team = "CYAN" if len(self.players) % 2 == 0 else "GOLD"
                qt, qa = gen_rapid_math(self.cls)
                self.players[pid] = {
                    "name": name,
                    "team": team,
                    "score": 0,
                    "q_text": qt,
                    "q_ans": qa,
                    "q_id": 1,
                    "frozen_until": 0.0,
                }
            else:
                self.players[pid]["name"] = name

    def launch_mode(self, mode_name, cls):
        with self.lock:
            self.mode = mode_name
            self.cls = cls
            for idx, p in enumerate(self.players.values()):
                p["score"] = 0
                p["team"] = "CYAN" if idx % 2 == 0 else "GOLD"
                p["frozen_until"] = 0.0
                qt, qa = gen_rapid_math(cls)
                p["q_text"] = qt
                p["q_ans"] = qa
                p["q_id"] += 1

            if mode_name == "CANNON":
                self._roll_cannon_targets()
                self.cannon_shots = []
            elif mode_name == "TUGOFWAR":
                self.rope_pos = 0.0
                self.tug_winner = ""
            elif mode_name == "JENGA":
                self.jenga_blocks = [random.randint(4, 16) for _ in range(7)]
                rem = sum(self.jenga_blocks) % 10
                if rem != 0:
                    self.jenga_blocks[-1] += (10 - rem)
                self.jenga_rule_type = "MULT10"
                self.jenga_turn_idx = 0
                self.jenga_turn_start = time.time()
                self.jenga_collapsed = False
                self.jenga_loser = ""
                self.jenga_last_move = f"Start Weight: {sum(self.jenga_blocks)} (Safe Multiple of 10!)"

    def _roll_cannon_targets(self):
        self.cannon_chest_q, self.cannon_chest_ans = gen_rapid_math(self.cls)
        self.cannon_shield_q, self.cannon_shield_ans = gen_rapid_math(self.cls)
        self.cannon_round += 1

    def handle_action(self, pid, act, val_str):
        with self.lock:
            if pid not in self.players:
                self.register_player(pid, pid)
            p = self.players[pid]

            if time.time() < p["frozen_until"]:
                rem = int(p["frozen_until"] - time.time()) + 1
                return {"clear": False, "msg": f"Frozen for {rem}s!"}

            try:
                val = int(val_str)
            except ValueError:
                return {"clear": False, "msg": "Enter a valid number!"}

            if self.mode == "CANNON":
                if act == "CHEST":
                    if val == self.cannon_chest_ans:
                        p["score"] += 40
                        self.cannon_shots.append({"team": p["team"], "target": "CHEST", "t0": time.time()})
                        self._roll_cannon_targets()
                        self.sfx_callback("correct")
                        return {"clear": True, "msg": "DIRECT HIT ON GOLDEN CHEST! +40 PTS"}
                    self.sfx_callback("wrong")
                    return {"clear": True, "msg": "Missed Chest! Recalculate target."}
                elif act == "SHIELD":
                    if val == self.cannon_shield_ans:
                        p["score"] += 25
                        self.cannon_shots.append({"team": p["team"], "target": "SHIELD", "t0": time.time()})
                        for other_id, op in self.players.items():
                            if other_id != pid and op["team"] != p["team"]:
                                op["frozen_until"] = time.time() + 5.0
                        self._roll_cannon_targets()
                        self.sfx_callback("fanfare")
                        return {"clear": True, "msg": "OPPONENT SHIELD FROZEN FOR 5s! +25 PTS"}
                    self.sfx_callback("wrong")
                    return {"clear": True, "msg": "Shield lock deflected shot!"}

            elif self.mode == "TUGOFWAR":
                if self.tug_winner:
                    return {"clear": True, "msg": f"{self.tug_winner} ALREADY WON!"}
                if val == p["q_ans"]:
                    p["score"] += 15
                    pull = -1.2 if p["team"] == "CYAN" else 1.2
                    self.rope_pos = max(-10.0, min(10.0, self.rope_pos + pull))
                    qt, qa = gen_rapid_math(self.cls)
                    p["q_text"], p["q_ans"] = qt, qa
                    p["q_id"] += 1
                    self.sfx_callback("correct")
                    if self.rope_pos <= -9.5:
                        self.tug_winner = "TEAM CYAN"
                        self.sfx_callback("fanfare")
                    elif self.rope_pos >= 9.5:
                        self.tug_winner = "TEAM GOLD"
                        self.sfx_callback("fanfare")
                    return {"clear": True, "msg": f"YANKED ROPE 1m FOR TEAM {p['team']}!"}
                else:
                    self.sfx_callback("wrong")
                    return {"clear": True, "msg": "Wrong! Rope slipped — try again!"}

            elif self.mode == "JENGA":
                if self.jenga_collapsed:
                    return {"clear": True, "msg": "Tower collapsed! Wait for next round."}
                pids = list(self.players.keys())
                if pids and pids[self.jenga_turn_idx % len(pids)] != pid:
                    cur_name = self.players[pids[self.jenga_turn_idx % len(pids)]]["name"]
                    return {"clear": False, "msg": f"Wait! It is {cur_name}'s turn."}

                cur_total = sum(self.jenga_blocks)
                if act == "PULL":
                    if val not in self.jenga_blocks:
                        return {"clear": True, "msg": f"No block with value {val} in tower!"}
                    new_total = cur_total - val
                else:
                    if val < 1 or val > 25:
                        return {"clear": True, "msg": "Stack a block between 1 and 25!"}
                    new_total = cur_total + val

                safe = (new_total % 10 == 0) if self.jenga_rule_type == "MULT10" else is_prime(new_total)
                if safe and new_total > 0:
                    if act == "PULL":
                        self.jenga_blocks.remove(val)
                    else:
                        self.jenga_blocks.append(val)
                    p["score"] += 25
                    self.jenga_turn_idx += 1
                    self.jenga_turn_start = time.time()
                    self.jenga_rule_type = "PRIME" if self.jenga_rule_type == "MULT10" else "MULT10"
                    rule_txt = "PRIME NUMBER" if self.jenga_rule_type == "PRIME" else "MULTIPLE OF 10"
                    self.jenga_last_move = f"{p['name']} made {new_total}! Next Safe Rule: {rule_txt}"
                    self.sfx_callback("correct")
                    return {"clear": True, "msg": f"SAFE! New Weight = {new_total} (+25 pts)"}
                else:
                    self.jenga_collapsed = True
                    self.jenga_collapse_time = time.time()
                    self.jenga_loser = f"{p['name']} (Weight {new_total} broke balance!)"
                    self.sfx_callback("wrong")
                    return {"clear": True, "msg": f"CRASH! {new_total} broke the tower rule!"}

            return {"clear": False, "msg": "Waiting for host..."}

    def tick_jenga_timeout(self):
        with self.lock:
            if self.mode == "JENGA" and not self.jenga_collapsed and self.players:
                if time.time() - self.jenga_turn_start >= 10.0:
                    pids = list(self.players.keys())
                    victim = self.players[pids[self.jenga_turn_idx % len(pids)]]["name"]
                    self.jenga_collapsed = True
                    self.jenga_collapse_time = time.time()
                    self.jenga_loser = f"{victim} ran out of time (10s)!"
                    self.sfx_callback("wrong")

    def get_client_state(self, pid):
        with self.lock:
            p = self.players.get(pid)
            if not p:
                return {"mode": "LOBBY", "mode_label": "LOBBY", "team_label": "", "qtext": "Tap Join!", "score": 0, "qkey": "0"}
            frozen = time.time() < p["frozen_until"]
            f_rem = max(0, int(p["frozen_until"] - time.time()) + 1) if frozen else 0

            if self.mode == "CANNON":
                return {
                    "mode": "CANNON",
                    "mode_label": f"COORDINATE CANNON • TEAM {p['team']}",
                    "team_label": f"CLS {self.cls}",
                    "qtext": f"CHEST: {self.cannon_chest_q}",
                    "subtext": f"SHIELD: {self.cannon_shield_q}",
                    "score": p["score"],
                    "qkey": f"C_{self.cannon_round}",
                    "frozen": frozen,
                    "freeze_rem": f_rem,
                }
            elif self.mode == "TUGOFWAR":
                return {
                    "mode": "TUGOFWAR",
                    "mode_label": "BOMB TUG-OF-WAR",
                    "team_label": f"TEAM {p['team']}",
                    "qtext": p["q_text"],
                    "subtext": "Solve fast to yank the bomb rope 1m!",
                    "score": p["score"],
                    "qkey": f"T_{p['q_id']}",
                    "frozen": False,
                    "freeze_rem": 0,
                }
            elif self.mode == "JENGA":
                pids = list(self.players.keys())
                active_pid = pids[self.jenga_turn_idx % len(pids)] if pids else ""
                is_my_turn = (active_pid == pid)
                rule_txt = "MULTIPLE OF 10 (e.g. 40, 50, 60)" if self.jenga_rule_type == "MULT10" else "PRIME NUMBER (e.g. 37, 41, 43)"
                return {
                    "mode": "JENGA",
                    "mode_label": "EQUATION JENGA",
                    "team_label": "YOUR TURN!" if is_my_turn else "WATCH TOWER",
                    "qtext": f"Current Tower Weight: {sum(self.jenga_blocks)} | Blocks: {self.jenga_blocks}",
                    "subtext": f"Target Rule: {rule_txt}",
                    "score": p["score"],
                    "qkey": f"J_{self.jenga_turn_idx}",
                    "frozen": False,
                    "freeze_rem": 0,
                }
            return {
                "mode": "LOBBY",
                "mode_label": "ARENA LOBBY",
                "team_label": f"TEAM {p['team']}",
                "qtext": "Connected! Look at the laptop screen to start.",
                "subtext": "",
                "score": p["score"],
                "qkey": "LOBBY",
                "frozen": False,
                "freeze_rem": 0,
            }


class SoundEngine:
    def __init__(self):
        self.ready = False
        self.sounds = {}
        try:
            pygame.mixer.init(frequency=22050, size=-16, channels=1, buffer=512)
            self.ready = True
            self.sounds["click"] = self._make_tone([(680, 0.04, 0.22)])
            self.sounds["tick"] = self._make_tone([(980, 0.035, 0.20)])
            self.sounds["correct"] = self._make_tone([(587, 0.08, 0.30), (880, 0.14, 0.35)])
            self.sounds["wrong"] = self._make_tone([(260, 0.14, 0.30), (200, 0.22, 0.30)])
            self.sounds["fanfare"] = self._make_tone([(523, 0.09, 0.30), (659, 0.09, 0.30), (784, 0.09, 0.30), (1047, 0.22, 0.40)])
        except Exception:
            self.ready = False

    def _make_tone(self, seq):
        sample_rate = 22050
        buf = array.array("h")
        for freq, dur, vol in seq:
            n_samples = int(sample_rate * dur)
            for i in range(n_samples):
                env = min(1.0, i / 120.0) * min(1.0, (n_samples - i) / 180.0)
                val = int(32767 * vol * env * math.sin(2.0 * math.pi * freq * i / sample_rate))
                buf.append(val)
        return pygame.mixer.Sound(buffer=buf.tobytes())

    def play(self, name, enabled=True):
        if self.ready and enabled and name in self.sounds:
            try:
                self.sounds[name].play()
            except Exception:
                pass


def make_qr_surface(url, size=196):
    surf = pygame.Surface((size, size))
    surf.fill((255, 255, 255))
    if HAS_QRCODE:
        qr = qrcode.QRCode(box_size=6, border=2)
        qr.add_data(url)
        qr.make(fit=True)
        matrix = qr.get_matrix()
        n = len(matrix)
        cell = max(1, size // n)
        offset = (size - cell * n) // 2
        for r in range(n):
            for c in range(n):
                if matrix[r][c]:
                    pygame.draw.rect(surf, BG_DARK, (offset + c * cell, offset + r * cell, cell, cell))
    else:
        pygame.draw.rect(surf, BG_DARK, (8, 8, size - 16, size - 16), 3)
        f = pygame.font.SysFont("segoeui", 16, bold=True)
        t1 = f.render("OPEN ON PHONE:", True, BG_DARK)
        t2 = f.render(url.replace("http://", ""), True, ACCENT_BLUE)
        surf.blit(t1, t1.get_rect(center=(size // 2, size // 2 - 14)))
        surf.blit(t2, t2.get_rect(center=(size // 2, size // 2 + 14)))
    return surf


def load_font(size, bold=False):
    candidates = ["Nirmala UI", "Noto Sans Kannada", "Segoe UI", "Arial"]
    for name in candidates:
        path = pygame.font.match_font(name, bold=bold)
        if path:
            return pygame.font.Font(path, size)
    return pygame.font.SysFont(None, size, bold=bold)


class ArduinoBridge:
    def __init__(self):
        self.ser = None
        self.port_name = "NONE"
        self.connected = False
        self.available_ports = []
        self.refresh_ports()

    def refresh_ports(self):
        if not HAS_SERIAL:
            self.available_ports = []
            return
        self.available_ports = [p.device for p in serial.tools.list_ports.comports()]

    def auto_connect(self):
        if not HAS_SERIAL:
            return False
        self.refresh_ports()
        for p in self.available_ports:
            if self.connect(p):
                return True
        return False

    def connect(self, port):
        if not HAS_SERIAL:
            return False
        self.disconnect()
        try:
            self.ser = serial.Serial(port, 115200, timeout=0.02)
            time.sleep(1.6)
            self.ser.reset_input_buffer()
            self.port_name = port
            self.connected = True
            self.send("PING")
            return True
        except Exception:
            self.ser = None
            self.connected = False
            self.port_name = "NONE"
            return False

    def disconnect(self):
        if self.ser:
            try:
                self.ser.close()
            except Exception:
                pass
        self.ser = None
        self.connected = False
        self.port_name = "NONE"

    def send(self, msg):
        if self.connected and self.ser:
            try:
                self.ser.write((msg.strip() + "\n").encode("utf-8"))
            except Exception:
                self.disconnect()

    def poll_lines(self):
        lines = []
        if not self.connected or not self.ser:
            return lines
        try:
            while self.ser.in_waiting > 0:
                raw = self.ser.readline().decode("utf-8", errors="ignore").strip()
                if raw:
                    lines.append(raw)
        except Exception:
            self.disconnect()
        return lines


class Button:
    def __init__(self, rect, label, sublabel="", color=CARD_BG, border=BORDER_DARK, text_color=TEXT_MAIN, font_size=18):
        self.rect = pygame.Rect(rect)
        self.label = label
        self.sublabel = sublabel
        self.color = color
        self.border = border
        self.text_color = text_color
        self.font_size = font_size

    def draw(self, surf, fonts, active=False, flash=False):
        mx, my = pygame.mouse.get_pos()
        hovered = self.rect.collidepoint(mx, my)
        if flash:
            fill = (22, 101, 52)
            bcol = ACCENT_GREEN
        elif active:
            fill = tuple(min(255, c + 24) for c in self.color)
            bcol = ACCENT_GOLD
        elif hovered:
            fill = tuple(min(255, c + 14) for c in self.color)
            bcol = ACCENT_CYAN
        else:
            fill = self.color
            bcol = self.border

        pygame.draw.rect(surf, fill, self.rect, border_radius=12)
        pygame.draw.rect(surf, bcol, self.rect, width=2 if not (active or flash) else 3, border_radius=12)

        f = fonts[self.font_size]
        if self.sublabel:
            t1 = f.render(self.label, True, self.text_color)
            t2 = fonts[14].render(self.sublabel, True, ACCENT_GOLD if active else TEXT_MUTED)
            surf.blit(t1, t1.get_rect(center=(self.rect.centerx, self.rect.centery - 10)))
            surf.blit(t2, t2.get_rect(center=(self.rect.centerx, self.rect.centery + 12)))
        else:
            txt = f.render(self.label, True, self.text_color)
            surf.blit(txt, txt.get_rect(center=self.rect.center))

    def clicked(self, event):
        return event.type == pygame.MOUSEBUTTONDOWN and event.button == 1 and self.rect.collidepoint(event.pos)


def draw_wrapped_text(surf, text, font, color, rect, line_spacing=6):
    words = text.split(" ")
    lines = []
    cur = ""
    for w in words:
        test = (cur + " " + w).strip()
        if font.size(test)[0] <= rect.width:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)

    y = rect.top
    for line in lines:
        if y + font.get_height() > rect.bottom:
            break
        img = font.render(line, True, color)
        surf.blit(img, (rect.left, y))
        y += font.get_height() + line_spacing


def draw_pill(surf, x, y, text, font, bg_col, border_col, text_col):
    w = font.size(text)[0] + 24
    h = 30
    rect = pygame.Rect(x, y, w, h)
    pygame.draw.rect(surf, bg_col, rect, border_radius=15)
    pygame.draw.rect(surf, border_col, rect, width=1, border_radius=15)
    img = font.render(text, True, text_col)
    surf.blit(img, img.get_rect(center=rect.center))
    return w


class SoloSceneRenderer:
    def __init__(self):
        self.t = 0.0

    def update(self, dt):
        self.t += dt

    def draw(self, surf, rect, scene_type, pa, pb, fonts):
        pygame.draw.rect(surf, CARD_BG, rect, border_radius=16)
        pygame.draw.rect(surf, BORDER_DARK, rect, width=2, border_radius=16)
        hdr = fonts[18].render(f"LIVE VISUAL SCENARIO: {scene_type}", True, ACCENT_CYAN)
        surf.blit(hdr, (rect.x + 22, rect.y + 16))

        inner = pygame.Rect(rect.x + 20, rect.y + 52, rect.width - 40, rect.height - 72)
        pygame.draw.rect(surf, INNER_BG, inner, border_radius=14)
        pygame.draw.rect(surf, BORDER_DARK, inner, width=1, border_radius=14)

        if scene_type == "SHOP":
            counter_y = inner.bottom - 150
            pygame.draw.rect(surf, (42, 54, 82), (inner.x + 70, counter_y, inner.width - 140, 84), border_radius=10)
            bx, by = inner.centerx - 75, counter_y - 52
            pygame.draw.polygon(surf, (180, 125, 58), [(bx, by + 16), (bx + 150, by + 16), (bx + 128, by + 52), (bx + 22, by + 52)])
            for i in range(max(1, min(15, pa))):
                mx = bx + 26 + (i % 5) * 24
                my = by + 6 - (i // 5) * 13
                pygame.draw.circle(surf, ACCENT_GOLD, (mx, my), 10)
            draw_pill(surf, inner.centerx - 125, counter_y + 26, f"ITEM A = {pa}   |   ITEM B = {pb}", fonts[15], HEADER_BG, ACCENT_GOLD, ACCENT_GOLD)

        elif scene_type == "TANK":
            tx, ty, tw, th = inner.centerx - 130, inner.y + 56, 260, inner.height - 140
            wh = int((th - 8) * (0.60 + 0.08 * math.sin(self.t * 2.2)))
            pygame.draw.rect(surf, CARD_BG, (tx, ty, tw, th), border_radius=12)
            pygame.draw.rect(surf, (14, 165, 233), (tx + 4, ty + th - wh - 4, tw - 8, wh), border_bottom_left_radius=10, border_bottom_right_radius=10)
            pygame.draw.rect(surf, ACCENT_CYAN, (tx, ty, tw, th), width=3, border_radius=12)
            draw_pill(surf, inner.centerx - 130, inner.bottom - 46, f"VOLUME A = {pa}   |   DIVISOR B = {pb}", fonts[15], HEADER_BG, ACCENT_CYAN, TEXT_MAIN)

        elif scene_type == "CRICKET":
            pitch = pygame.Rect(inner.x + 60, inner.centery - 60, inner.width - 120, 120)
            pygame.draw.rect(surf, (20, 62, 46), pitch, border_radius=16)
            pygame.draw.rect(surf, ACCENT_GREEN, pitch, width=2, border_radius=16)
            pygame.draw.line(surf, ACCENT_GOLD, (pitch.x + 36, pitch.centery - 24), (pitch.x + 36, pitch.centery + 24), 4)
            pygame.draw.line(surf, ACCENT_GOLD, (pitch.right - 36, pitch.centery - 24), (pitch.right - 36, pitch.centery + 24), 4)
            u = (self.t * 0.65) % 1.0
            bx = int((pitch.x + 50) * (1 - u) + (pitch.right - 50) * u)
            by = int(pitch.centery - 32 * abs(math.sin(math.pi * u)))
            pygame.draw.circle(surf, ACCENT_RED, (bx, by), 11)
            draw_pill(surf, inner.centerx - 130, inner.bottom - 46, f"SCORE A = {pa}   |   TARGET B = {pb}", fonts[15], HEADER_BG, ACCENT_GREEN, ACCENT_GREEN)

        elif scene_type == "TRAIN":
            track_y = inner.centery + 45
            pygame.draw.line(surf, TEXT_MUTED, (inner.x + 30, track_y), (inner.right - 30, track_y), 4)
            for tx in range(inner.x + 40, inner.right - 30, 28):
                pygame.draw.line(surf, BORDER_DARK, (tx, track_y), (tx, track_y + 10), 3)
            u = (self.t * 0.25) % 1.0
            train_x = inner.x + 40 + int(u * (inner.width - 220))
            pygame.draw.rect(surf, ACCENT_BLUE, (train_x, track_y - 54, 140, 46), border_radius=10)
            pygame.draw.rect(surf, ACCENT_CYAN, (train_x + 95, track_y - 44, 34, 20), border_radius=4)
            pygame.draw.circle(surf, ACCENT_GOLD, (train_x + 30, track_y - 6), 10)
            pygame.draw.circle(surf, ACCENT_GOLD, (train_x + 110, track_y - 6), 10)
            draw_pill(surf, inner.centerx - 130, inner.bottom - 46, f"SPEED A = {pa}   |   TIME B = {pb}", fonts[15], HEADER_BG, ACCENT_BLUE, TEXT_MAIN)

        else:
            for i in range(24):
                sx = inner.x + 25 + ((i * 89) % (inner.width - 50))
                sy = inner.y + 25 + ((i * 53) % (inner.height - 80))
                pygame.draw.circle(surf, TEXT_MUTED, (sx, sy), 2)
            u = (self.t * 0.35) % 1.0
            rx = inner.x + 70 + int(u * (inner.width - 140))
            ry = inner.bottom - 85 - int(4 * u * (1 - u) * (inner.height - 170))
            pygame.draw.circle(surf, ACCENT_GOLD, (rx, ry), 18)
            pygame.draw.circle(surf, ACCENT_PURPLE, (rx, ry), 23, 2)
            draw_pill(surf, inner.centerx - 130, inner.bottom - 46, f"STAGE A = {pa}   |   FACTOR B = {pb}", fonts[15], HEADER_BG, ACCENT_PURPLE, ACCENT_GOLD)


class TarkaKoshaApp:
    def __init__(self):
        pygame.init()
        pygame.display.set_caption("TARKAKOSHA | ತರ್ಕಕೋಶ — Interactive Exhibition Simulator")
        self.screen = pygame.display.set_mode((WIDTH, HEIGHT))
        self.clock = pygame.time.Clock()

        self.fonts = {
            14: load_font(14, bold=True),
            15: load_font(15, bold=True),
            16: load_font(16, bold=False),
            18: load_font(18, bold=True),
            20: load_font(20, bold=True),
            22: load_font(22, bold=True),
            24: load_font(24, bold=True),
            28: load_font(28, bold=True),
            34: load_font(34, bold=True),
            40: load_font(40, bold=True),
        }

        self.sfx = SoundEngine()
        self.sound_on = True
        self.bridge = ArduinoBridge()
        self.bridge.auto_connect()
        self.solo_renderer = SoloSceneRenderer()

        self.arena = ThreeGameArenaHub(lambda name: self.sfx.play(name, self.sound_on))
        self.arena.start_server()
        self.qr_surf = make_qr_surface(self.arena.url, size=196)

        self.ui_screen = "HOME"
        self.lcd_only_proof = False
        self.anim_t = 0.0

        self.selected_class = 7
        self.q_num_str = "1/5"
        self.q_per_session = 5
        self.score = 0
        self.best_score = 0
        self.streak = 0
        self.cheat_active = False

        self.scene_type = "SHOP"
        self.pa = 15
        self.pb = 5
        self.q_text = "Shop: Basket has 15 mangoes. Farmer adds 5 more. Total mangoes?"
        self.q_dur = 30
        self.rem_sec = 30
        self.user_input = "_"
        self.hint_msg = ""
        self.feedback_ok = True
        self.feedback_delta = 0
        self.feedback_correct = 0
        self.feedback_why = ""

        self.leaderboard = self.load_leaderboard()
        self.initials_buf = "VSM"
        self.score_saved_this_round = False

        self.last_pressed_key = ""
        self.last_pressed_until = 0.0

        self.standalone_ans = 20
        self.standalone_hint = "Add 15 + 5."
        self.standalone_why = "15 + 5 = 20 mangoes."
        self.standalone_q_idx = 0
        self.standalone_timer_start = time.time()

        self.custom_bank = self.load_bank()
        self.ed_class = 7
        self.ed_scene = "SHOP"
        self.ed_fields = {
            "text": "Shop: Basket has 15 mangoes. Farmer adds 5 more. Total mangoes?",
            "answer": "20",
            "hint": "Add 15 + 5.",
            "why": "15 + 5 = 20 mangoes."
        }
        self.active_ed_field = "text"
        self.status_banner = ""
        self.status_banner_until = 0.0

    def notify(self, msg, duration=3.0):
        self.status_banner = msg
        self.status_banner_until = time.time() + duration

    def flash_key(self, k):
        self.last_pressed_key = k
        self.last_pressed_until = time.time() + 0.22

    def get_band_name(self, cls):
        if cls <= 4:
            return "Junior (1-4)"
        elif cls <= 8:
            return "Middle (5-8)"
        return "Senior (9-12)"

    def load_leaderboard(self):
        if os.path.exists(SCORES_FILE):
            try:
                with open(SCORES_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return json.loads(json.dumps(DEFAULT_LEADERBOARD))

    def save_leaderboard_entry(self, initials, cls, score):
        band = self.get_band_name(cls)
        entries = self.leaderboard.get(band, [])
        clean_name = (initials.strip().upper() or "PLY")[:3]
        entries.append({"name": clean_name, "cls": cls, "score": score})
        entries.sort(key=lambda x: x["score"], reverse=True)
        self.leaderboard[band] = entries[:5]
        try:
            with open(SCORES_FILE, "w", encoding="utf-8") as f:
                json.dump(self.leaderboard, f, indent=2)
            self.score_saved_this_round = True
            self.sfx.play("fanfare", self.sound_on)
            self.notify(f"Saved {clean_name} ({score} pts) to {band} Leaderboard!")
        except Exception as e:
            self.notify(f"Save error: {e}")

    def load_bank(self):
        if os.path.exists(BANK_FILE):
            try:
                with open(BANK_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return list(DEFAULT_CUSTOM_BANK)

    def save_bank(self):
        try:
            with open(BANK_FILE, "w", encoding="utf-8") as f:
                json.dump(self.custom_bank, f, indent=2)
            self.notify("Saved to tarkakosha_bank.json!")
        except Exception as e:
            self.notify(f"Save error: {e}")

    def parse_arduino_line(self, line):
        if line.startswith("STATE:"):
            parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
            st = int(parts.get("STATE", 1))
            self.selected_class = int(parts.get("CLS", self.selected_class))
            self.q_num_str = parts.get("QIDX", self.q_num_str)
            if "/" in self.q_num_str:
                self.q_per_session = int(self.q_num_str.split("/")[1])
            self.score = int(parts.get("SCORE", self.score))
            self.best_score = int(parts.get("BEST", self.best_score))
            self.cheat_active = (parts.get("CHEAT", "0") == "1")
            self.sound_on = (parts.get("SND", "1") == "1")

            if not self.lcd_only_proof and self.ui_screen not in ("SETTINGS", "EDITOR", "PHONE_HUB", "ARENA_PLAY"):
                if st == 1 and self.ui_screen not in ("HOME", "CLASS_SELECT"):
                    self.ui_screen = "CLASS_SELECT"
                elif st == 2:
                    self.ui_screen = "GAMEPLAY"
                elif st == 3:
                    self.ui_screen = "FEEDBACK"
                elif st == 4:
                    self.ui_screen = "RESULT"

        elif line.startswith("SCENE:"):
            parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
            self.scene_type = parts.get("SCENE", "SHOP")
            self.pa = int(parts.get("PA", 5))
            self.pb = int(parts.get("PB", 5))
            self.selected_class = int(parts.get("CLS", self.selected_class))
            self.q_num_str = parts.get("QNUM", "1/5")
            self.q_dur = max(1, int(parts.get("DUR", 30)))
            self.rem_sec = self.q_dur
            self.q_text = parts.get("TEXT", "")
            self.hint_msg = ""
            self.user_input = "_"
            if not self.lcd_only_proof and self.ui_screen not in ("PHONE_HUB", "ARENA_PLAY"):
                self.ui_screen = "GAMEPLAY"

        elif line.startswith("INPUT:"):
            new_in = line.split(":", 1)[1]
            if new_in != "_" and len(new_in) >= len(self.user_input.replace("_", "")):
                self.flash_key(new_in[-1])
                self.sfx.play("click", self.sound_on)
            self.user_input = new_in

        elif line.startswith("TICK:"):
            self.rem_sec = int(line.split(":", 1)[1])
            if 0 < self.rem_sec <= 5:
                self.sfx.play("tick", self.sound_on)

        elif line.startswith("HINT:"):
            self.hint_msg = line.split(":", 1)[1]
            self.flash_key("A")

        elif line.startswith("ANS:"):
            parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
            res = parts.get("ANS", "NO")
            self.feedback_ok = (res == "OK")
            self.streak = (self.streak + 1) if self.feedback_ok else 0
            self.feedback_delta = int(parts.get("DELTA", 0))
            self.feedback_correct = int(parts.get("CORRECT", 0))
            self.score = int(parts.get("SCORE", self.score))
            self.feedback_why = parts.get("WHY", "")
            self.sfx.play("correct" if self.feedback_ok else "wrong", self.sound_on)
            if not self.lcd_only_proof and self.ui_screen not in ("PHONE_HUB", "ARENA_PLAY"):
                self.ui_screen = "FEEDBACK"

        elif line.startswith("END|"):
            parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
            self.score = int(parts.get("SCORE", self.score))
            self.best_score = int(parts.get("BEST", self.best_score))
            self.score_saved_this_round = False
            self.sfx.play("fanfare", self.sound_on)
            if not self.lcd_only_proof and self.ui_screen not in ("PHONE_HUB", "ARENA_PLAY"):
                self.ui_screen = "RESULT"

    def start_solo_session(self, cls):
        self.selected_class = cls
        self.streak = 0
        self.score_saved_this_round = False
        matching = [q for q in self.custom_bank if q.get("class") == cls]

        if matching:
            q = random.choice(matching)
            self.scene_type = q.get("scene", "SHOP")
            self.pa = int(q.get("pa", 5))
            self.pb = int(q.get("pb", 5))
            self.q_text = q.get("text", "")
            self.standalone_ans = int(q.get("answer", 0))
            self.standalone_hint = q.get("hint", "")
            self.standalone_why = q.get("why", "")
            self.user_input = "_"
            self.hint_msg = ""
            self.ui_screen = "GAMEPLAY"

        if self.bridge.connected:
            if matching:
                self.bridge.send(f"CUSTOMQ|{q['scene']}|{q['answer']}|{q['text']}|{q['hint']}|{q['why']}")
            self.bridge.send(f"CLASS:{cls}")
        elif not matching:
            self.score = 0
            self.standalone_q_idx = 1
            self._gen_offline_question(cls)
            self.ui_screen = "GAMEPLAY"

    def _gen_offline_question(self, cls):
        a = random.randint(3, 12) * cls
        b = random.randint(2, 9)
        self.scene_type = random.choice(["SHOP", "TANK", "CRICKET", "TRAIN", "ROCKET"])
        self.pa, self.pb = a, b
        self.standalone_ans = a + b
        self.q_text = f"Shop: Basket has {a} items. Farmer adds {b} more. Total items?"
        self.standalone_hint = f"Add {a} + {b}"
        self.standalone_why = f"{a} + {b} = {self.standalone_ans}"
        self.q_num_str = f"{self.standalone_q_idx}/{self.q_per_session}"
        self.q_dur = 30
        self.rem_sec = 30
        self.user_input = "_"
        self.hint_msg = ""
        self.standalone_timer_start = time.time()

    def send_key_or_offline(self, k):
        self.flash_key(k)
        self.sfx.play("click", self.sound_on)
        if self.bridge.connected:
            self.bridge.send(f"KEY:{k}")
            return
        if self.ui_screen == "GAMEPLAY":
            if k in "0123456789":
                cur = "" if self.user_input == "_" else self.user_input
                if len(cur) < 8:
                    self.user_input = cur + k
            elif k == "C":
                self.user_input = "_"
            elif k == "A":
                self.hint_msg = self.standalone_hint
            elif k == "D" and self.user_input != "_":
                val = int(self.user_input)
                self.feedback_ok = (val == self.standalone_ans)
                self.feedback_delta = 20 if self.feedback_ok else 0
                self.score += self.feedback_delta
                self.feedback_correct = self.standalone_ans
                self.feedback_why = self.standalone_why
                self.sfx.play("correct" if self.feedback_ok else "wrong", self.sound_on)
                self.ui_screen = "FEEDBACK"
        elif self.ui_screen == "FEEDBACK" and k in ("D", "*"):
            if self.standalone_q_idx >= self.q_per_session:
                self.ui_screen = "RESULT"
            else:
                self.standalone_q_idx += 1
                self._gen_offline_question(self.selected_class)
                self.ui_screen = "GAMEPLAY"

    def draw_header(self):
        pygame.draw.rect(self.screen, HEADER_BG, (0, 0, WIDTH, 84))
        pygame.draw.line(self.screen, BORDER_DARK, (0, 84), (WIDTH, 84), 2)

        t_main = self.fonts[28].render("TARKAKOSHA  |  ತರ್ಕಕೋಶ", True, ACCENT_GOLD)
        t_sub = self.fonts[14].render("Real-World Interactive Mathematics — Class 1 to 12", True, TEXT_MUTED)
        self.screen.blit(t_main, (32, 13))
        self.screen.blit(t_sub, (32, 50))

        if self.bridge.connected:
            draw_pill(self.screen, WIDTH - 375, 12, f"ARDUINO CONNECTED ({self.bridge.port_name})", self.fonts[14], (18, 52, 42), ACCENT_GREEN, ACCENT_GREEN)
        else:
            draw_pill(self.screen, WIDTH - 375, 12, "ARDUINO: OFFLINE (PREVIEW)", self.fonts[14], (58, 24, 32), ACCENT_RED, ACCENT_RED)

        with self.arena.lock:
            p_cnt = len(self.arena.players)
        draw_pill(self.screen, WIDTH - 375, 48, f"PHONES: {p_cnt}/8  •  {self.arena.url}", self.fonts[14], (24, 38, 66), ACCENT_CYAN, ACCENT_CYAN)
        return []

    def draw_home(self):
        lx = 48
        h1 = self.fonts[40].render("TARKAKOSHA  |  ತರ್ಕಕೋಶ", True, ACCENT_GOLD)
        h2 = self.fonts[18].render("Hands-On Hardware Math + 3 Phone Multiplayer Arena Games", True, TEXT_MUTED)
        self.screen.blit(h1, (lx, 112))
        self.screen.blit(h2, (lx, 162))

        info_card = pygame.Rect(lx, 202, 740, 116)
        pygame.draw.rect(self.screen, CARD_BG, info_card, border_radius=14)
        pygame.draw.rect(self.screen, BORDER_DARK, info_card, width=2, border_radius=14)
        lines = [
            "• Solo Mode: Class 1–12 visual scenarios with Arduino keypad & 16x2 LCD.",
            "• Phone Arena: Scan QR code to play Coordinate Cannon, Bomb Tug-of-War & Equation Jenga.",
            "• Live Tools: Customize questions in the Editor and track daily exhibition high scores."
        ]
        for idx, l in enumerate(lines):
            self.screen.blit(self.fonts[16].render(l, True, TEXT_MAIN if idx == 0 else TEXT_MUTED), (info_card.x + 22, info_card.y + 16 + idx * 30))

        btns = [
            ("PLAY_SOLO", Button((lx, 342, 358, 78), "SOLO SESSION", "Class 1–12 Visual Math", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=20)),
            ("OPEN_PHONE_HUB", Button((lx + 382, 342, 358, 78), "3 PHONE GAMES (QR)", "Cannon • Tug-of-War • Jenga", color=(38, 28, 68), border=ACCENT_PURPLE, text_color=ACCENT_CYAN, font_size=20)),
            ("LCD_PROOF", Button((lx, 440, 236, 66), "LCD-ONLY PROOF", font_size=18)),
            ("EDITOR", Button((lx + 252, 440, 236, 66), "QUESTION EDITOR", font_size=18)),
            ("SETTINGS", Button((lx + 504, 440, 236, 66), "SETTINGS", font_size=18)),
            ("RECONNECT", Button((lx, 526, 740, 54), "SCAN & CONNECT ARDUINO USB", font_size=18)),
        ]
        for _, b in btns:
            b.draw(self.screen, self.fonts)

        lb_rect = pygame.Rect(820, 112, 492, 468)
        pygame.draw.rect(self.screen, CARD_BG, lb_rect, border_radius=16)
        pygame.draw.rect(self.screen, ACCENT_GOLD, lb_rect, width=2, border_radius=16)

        lb_title = self.fonts[22].render("TODAY'S LEADERBOARD", True, ACCENT_GOLD)
        self.screen.blit(lb_title, lb_title.get_rect(center=(lb_rect.centerx, lb_rect.y + 28)))

        y_off = lb_rect.y + 62
        for band in ["Junior (1-4)", "Middle (5-8)", "Senior (9-12)"]:
            self.screen.blit(self.fonts[15].render(band.upper(), True, ACCENT_CYAN), (lb_rect.x + 24, y_off))
            y_off += 24
            for rank_i, ent in enumerate(self.leaderboard.get(band, [])[:3]):
                row_box = pygame.Rect(lb_rect.x + 22, y_off, lb_rect.width - 44, 29)
                pygame.draw.rect(self.screen, INNER_BG, row_box, border_radius=8)
                pygame.draw.rect(self.screen, BORDER_DARK, row_box, width=1, border_radius=8)
                self.screen.blit(self.fonts[15].render(f"#{rank_i + 1}  {ent['name']}  (Cls {ent['cls']})", True, ACCENT_GOLD if rank_i == 0 else TEXT_MAIN), (row_box.x + 14, row_box.y + 5))
                s_img = self.fonts[15].render(f"{ent['score']} pts", True, ACCENT_GREEN)
                self.screen.blit(s_img, (row_box.right - s_img.get_width() - 14, row_box.y + 5))
                y_off += 34
            y_off += 8

        return btns

    def draw_phone_hub(self):
        self.screen.blit(self.fonts[34].render("PHONE MULTIPLAYER ARENA", True, ACCENT_GOLD), (48, 102))
        self.screen.blit(self.fonts[18].render("Scan the QR code on phones, pick a class, and launch any of the 3 games.", True, TEXT_MUTED), (48, 142))

        qr_card = pygame.Rect(48, 182, 410, 560)
        pygame.draw.rect(self.screen, CARD_BG, qr_card, border_radius=16)
        pygame.draw.rect(self.screen, ACCENT_CYAN, qr_card, width=2, border_radius=16)

        qr_bg = pygame.Rect(qr_card.centerx - 108, qr_card.y + 20, 216, 216)
        pygame.draw.rect(self.screen, (255, 255, 255), qr_bg, border_radius=12)
        self.screen.blit(self.qr_surf, (qr_bg.x + 10, qr_bg.y + 10))

        u_val = self.fonts[20].render(self.arena.url, True, ACCENT_GOLD)
        self.screen.blit(u_val, u_val.get_rect(center=(qr_card.centerx, qr_card.y + 260)))

        with self.arena.lock:
            plist = list(self.arena.players.values())
        self.screen.blit(self.fonts[15].render(f"CONNECTED PHONES ({len(plist)}/8):", True, ACCENT_CYAN), (qr_card.x + 22, qr_card.y + 294))
        for i in range(6):
            ry = qr_card.y + 324 + i * 35
            rbox = pygame.Rect(qr_card.x + 22, ry, qr_card.width - 44, 29)
            pygame.draw.rect(self.screen, INNER_BG, rbox, border_radius=7)
            if i < len(plist):
                p = plist[i]
                tcol = ACCENT_CYAN if p["team"] == "CYAN" else ACCENT_GOLD
                self.screen.blit(self.fonts[15].render(f"• {p['name']}  (Team {p['team']})", True, tcol), (rbox.x + 12, rbox.y + 5))
            else:
                self.screen.blit(self.fonts[14].render("Waiting for phone to join...", True, TEXT_MUTED), (rbox.x + 12, rbox.y + 6))

        rx = 484
        rw = WIDTH - rx - 48
        btns = []

        self.screen.blit(self.fonts[18].render("Class Level:", True, TEXT_MAIN), (rx, 188))
        for cls in range(1, 13):
            b = Button((rx + 125 + (cls - 1) * 58, 182, 50, 38), str(cls), font_size=16)
            b.draw(self.screen, self.fonts, active=(self.selected_class == cls))
            btns.append((f"ARENACLS_{cls}", b))

        game_cards = [
            ("LAUNCH_CANNON", "1. COORDINATE CANNON",
             "Solve target equations on your phone to hit the Golden Chest (+40 pts) or freeze an opponent's shield for 5 seconds.",
             ACCENT_CYAN, 238),
            ("LAUNCH_TUG", "2. BOMB TUG-OF-WAR",
             "Team Cyan vs. Team Gold! Solve fast math questions on your phone to yank the bomb rope 1m toward your side.",
             ACCENT_GOLD, 398),
            ("LAUNCH_JENGA", "3. EQUATION JENGA",
             "10-second turns! Pull (-) or Stack (+) numbered blocks to hit a Multiple of 10 or Prime Number—or crash the tower.",
             ACCENT_PURPLE, 558),
        ]

        for tag, title, desc, col, cy in game_cards:
            c_rect = pygame.Rect(rx, cy, rw, 140)
            pygame.draw.rect(self.screen, CARD_BG, c_rect, border_radius=14)
            pygame.draw.rect(self.screen, col, c_rect, width=2, border_radius=14)
            self.screen.blit(self.fonts[22].render(title, True, col), (c_rect.x + 22, c_rect.y + 16))
            draw_wrapped_text(self.screen, desc, self.fonts[16], TEXT_MAIN, pygame.Rect(c_rect.x + 22, c_rect.y + 50, c_rect.width - 235, 76))
            b_play = Button((c_rect.right - 190, c_rect.y + 42, 168, 56), "LAUNCH", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=18)
            b_play.draw(self.screen, self.fonts)
            btns.append((tag, b_play))

        b_home = Button((WIDTH - 190, 104, 142, 44), "HOME", font_size=16)
        b_home.draw(self.screen, self.fonts)
        btns.append(("HOME", b_home))
        return btns

    def draw_arena_play(self):
        with self.arena.lock:
            mode = self.arena.mode
            players = list(self.arena.players.values())

        btns = []
        b_lobby = Button((24, 100, 210, 44), "PHONE GAME HUB", font_size=15)
        b_reset = Button((248, 100, 190, 44), "RESTART ROUND", color=(24, 42, 74), border=ACCENT_CYAN, text_color=ACCENT_CYAN, font_size=15)
        b_lobby.draw(self.screen, self.fonts)
        b_reset.draw(self.screen, self.fonts)
        btns.extend([("OPEN_PHONE_HUB", b_lobby), ("RESTART_ARENA", b_reset)])

        arena_rect = pygame.Rect(24, 156, WIDTH - 48, 598)
        pygame.draw.rect(self.screen, CARD_BG, arena_rect, border_radius=18)
        pygame.draw.rect(self.screen, BORDER_DARK, arena_rect, width=2, border_radius=18)

        if mode == "CANNON":
            with self.arena.lock:
                chest_q = self.arena.cannon_chest_q
                shield_q = self.arena.cannon_shield_q
                shots = list(self.arena.cannon_shots)

            field = pygame.Rect(arena_rect.x + 20, arena_rect.y + 20, arena_rect.width - 40, arena_rect.height - 136)
            pygame.draw.rect(self.screen, INNER_BG, field, border_radius=14)
            pygame.draw.rect(self.screen, BORDER_DARK, field, width=1, border_radius=14)
            for i in range(28):
                sx = field.x + 30 + ((i * 97) % (field.width - 60))
                sy = field.y + 25 + ((i * 61) % (field.height - 50))
                pygame.draw.circle(self.screen, (148, 163, 184), (sx, sy), 2)

            cy_mid = field.centery
            left_x, right_x = field.x + 110, field.right - 110
            pygame.draw.circle(self.screen, ACCENT_CYAN, (left_x, cy_mid), 34)
            pygame.draw.rect(self.screen, ACCENT_CYAN, (left_x + 14, cy_mid - 11, 46, 22), border_radius=6)
            pygame.draw.circle(self.screen, ACCENT_GOLD, (right_x, cy_mid), 34)
            pygame.draw.rect(self.screen, ACCENT_GOLD, (right_x - 60, cy_mid - 11, 46, 22), border_radius=6)

            chest_y = cy_mid + int(42 * math.sin(self.anim_t * 2.2))
            chest_r = pygame.Rect(field.centerx - 60, chest_y - 34, 120, 68)
            pygame.draw.rect(self.screen, (52, 38, 14), chest_r, border_radius=12)
            pygame.draw.rect(self.screen, ACCENT_GOLD, chest_r, width=3, border_radius=12)
            c_lbl = self.fonts[16].render("CHEST +40", True, ACCENT_GOLD)
            self.screen.blit(c_lbl, c_lbl.get_rect(center=chest_r.center))

            now = time.time()
            for sh in shots:
                age = now - sh["t0"]
                if age < 0.7:
                    u = age / 0.7
                    sx0 = left_x + 50 if sh["team"] == "CYAN" else right_x - 50
                    sx1 = field.centerx if sh["target"] == "CHEST" else (right_x if sh["team"] == "CYAN" else left_x)
                    px = int(sx0 * (1 - u) + sx1 * u)
                    py = int(cy_mid * (1 - u) + (chest_y if sh["target"] == "CHEST" else cy_mid) * u - 55 * math.sin(math.pi * u))
                    pygame.draw.circle(self.screen, ACCENT_GREEN, (px, py), 11)

            b1 = pygame.Rect(arena_rect.x + 24, arena_rect.bottom - 102, 620, 82)
            b2 = pygame.Rect(arena_rect.right - 644, arena_rect.bottom - 102, 620, 82)
            pygame.draw.rect(self.screen, INNER_BG, b1, border_radius=12)
            pygame.draw.rect(self.screen, ACCENT_GOLD, b1, width=2, border_radius=12)
            pygame.draw.rect(self.screen, INNER_BG, b2, border_radius=12)
            pygame.draw.rect(self.screen, ACCENT_CYAN, b2, width=2, border_radius=12)

            self.screen.blit(self.fonts[14].render("GOLDEN CHEST (+40 PTS):", True, ACCENT_GOLD), (b1.x + 16, b1.y + 10))
            self.screen.blit(self.fonts[24].render(chest_q, True, TEXT_MAIN), (b1.x + 16, b1.y + 38))
            self.screen.blit(self.fonts[14].render("OPPONENT SHIELD (FREEZE 5s +25 PTS):", True, ACCENT_CYAN), (b2.x + 16, b2.y + 10))
            self.screen.blit(self.fonts[24].render(shield_q, True, TEXT_MAIN), (b2.x + 16, b2.y + 38))

        elif mode == "TUGOFWAR":
            with self.arena.lock:
                rpos = self.arena.rope_pos
                winner = self.arena.tug_winner

            danger = abs(rpos) / 10.0
            tick_interval = max(0.18, 0.95 - danger * 0.75)
            if not winner and time.time() - self.arena.tug_last_tick >= tick_interval:
                self.arena.tug_last_tick = time.time()
                self.sfx.play("tick", self.sound_on)

            pit_rect = pygame.Rect(arena_rect.centerx - 250, arena_rect.y + 135, 500, 210)
            pygame.draw.rect(self.screen, (42, 18, 26), pit_rect, border_radius=16)
            pygame.draw.rect(self.screen, ACCENT_RED, pit_rect, width=2, border_radius=16)

            self.screen.blit(self.fonts[28].render("TEAM CYAN", True, ACCENT_CYAN), (arena_rect.x + 55, arena_rect.y + 150))
            self.screen.blit(self.fonts[28].render("TEAM GOLD", True, ACCENT_GOLD), (arena_rect.right - 235, arena_rect.y + 150))

            rope_y = arena_rect.y + 240
            pygame.draw.line(self.screen, (203, 174, 118), (arena_rect.x + 90, rope_y), (arena_rect.right - 90, rope_y), 8)
            bomb_x = arena_rect.centerx + int((rpos / 10.0) * 230)
            pulse = 34 + int(5 * math.sin(self.anim_t * (10 + danger * 18)))
            pygame.draw.circle(self.screen, CARD_BG, (bomb_x, rope_y), pulse)
            pygame.draw.circle(self.screen, ACCENT_RED, (bomb_x, rope_y), pulse, 4)
            b_lbl = self.fonts[18].render(f"{rpos:+.1f}m", True, TEXT_MAIN)
            self.screen.blit(b_lbl, b_lbl.get_rect(center=(bomb_x, rope_y)))

            banner = f"{winner} WINS THE TUG-OF-WAR!" if winner else "Solve fast on your phone to pull the bomb 1m toward your side!"
            b_img = self.fonts[24 if not winner else 34].render(banner, True, ACCENT_GREEN if winner else TEXT_MAIN)
            self.screen.blit(b_img, b_img.get_rect(center=(arena_rect.centerx, arena_rect.y + 72)))

            cyan_names = [f"{p['name']}({p['score']})" for p in players if p["team"] == "CYAN"]
            gold_names = [f"{p['name']}({p['score']})" for p in players if p["team"] == "GOLD"]
            self.screen.blit(self.fonts[18].render("Cyan Squad: " + (", ".join(cyan_names) or "Scan QR to join"), True, ACCENT_CYAN), (arena_rect.x + 40, arena_rect.bottom - 76))
            self.screen.blit(self.fonts[18].render("Gold Squad: " + (", ".join(gold_names) or "Scan QR to join"), True, ACCENT_GOLD), (arena_rect.x + 40, arena_rect.bottom - 42))

        else:
            self.arena.tick_jenga_timeout()
            with self.arena.lock:
                blocks = list(self.arena.jenga_blocks)
                rule = self.arena.jenga_rule_type
                collapsed = self.arena.jenga_collapsed
                c_time = self.arena.jenga_collapse_time
                loser = self.arena.jenga_loser
                last_mv = self.arena.jenga_last_move
                t_start = self.arena.jenga_turn_start
                t_idx = self.arena.jenga_turn_idx

            total_wt = sum(blocks)
            rule_str = "MULTIPLE OF 10" if rule == "MULT10" else "PRIME NUMBER"

            wt_img = self.fonts[34].render(f"TOWER WEIGHT: {total_wt}   |   TARGET: {rule_str}", True, ACCENT_GOLD)
            self.screen.blit(wt_img, wt_img.get_rect(center=(arena_rect.centerx, arena_rect.y + 44)))
            mv_img = self.fonts[18].render(last_mv, True, ACCENT_CYAN)
            self.screen.blit(mv_img, mv_img.get_rect(center=(arena_rect.centerx, arena_rect.y + 84)))

            base_y = arena_rect.bottom - 72
            pygame.draw.rect(self.screen, BORDER_DARK, (arena_rect.centerx - 180, base_y, 360, 16), border_radius=6)

            for idx, val in enumerate(blocks):
                bw, bh = 180, 42
                if collapsed:
                    fall_dt = min(2.0, time.time() - c_time)
                    dx = int(((idx % 2) * 2 - 1) * fall_dt * (90 + idx * 25))
                    dy = int(fall_dt * fall_dt * 180)
                    bx = arena_rect.centerx - bw // 2 + dx
                    by = min(base_y - bh, base_y - (idx + 1) * (bh + 4) + dy)
                else:
                    wobble = int((4 + idx * 1.3) * math.sin(self.anim_t * 4.2 + idx * 0.6))
                    bx = arena_rect.centerx - bw // 2 + wobble
                    by = base_y - (idx + 1) * (bh + 4)

                b_rect = pygame.Rect(bx, by, bw, bh)
                b_col = (44, 34, 76) if not collapsed else (58, 24, 32)
                pygame.draw.rect(self.screen, b_col, b_rect, border_radius=8)
                pygame.draw.rect(self.screen, ACCENT_PURPLE if not collapsed else ACCENT_RED, b_rect, width=2, border_radius=8)
                v_txt = self.fonts[20].render(f"BLOCK: {val}", True, TEXT_MAIN)
                self.screen.blit(v_txt, v_txt.get_rect(center=b_rect.center))

            if collapsed:
                cr_img = self.fonts[28].render(f"TOWER COLLAPSED — {loser}", True, ACCENT_RED)
                self.screen.blit(cr_img, cr_img.get_rect(center=(arena_rect.centerx, arena_rect.y + 145)))
            elif players:
                cur_p = players[t_idx % len(players)]
                rem_t = max(0, 10 - int(time.time() - t_start))
                turn_box = pygame.Rect(arena_rect.x + 36, arena_rect.y + 140, 320, 116)
                pygame.draw.rect(self.screen, INNER_BG, turn_box, border_radius=12)
                pygame.draw.rect(self.screen, ACCENT_GREEN, turn_box, width=2, border_radius=12)
                self.screen.blit(self.fonts[15].render("ACTIVE TURN:", True, TEXT_MUTED), (turn_box.x + 18, turn_box.y + 14))
                self.screen.blit(self.fonts[28].render(cur_p["name"], True, ACCENT_GREEN), (turn_box.x + 18, turn_box.y + 42))
                self.screen.blit(self.fonts[18].render(f"Time Left: {rem_t}s", True, ACCENT_GOLD), (turn_box.x + 18, turn_box.y + 80))

        return btns

    def draw_gameplay(self):
        scene_rect = pygame.Rect(24, 104, 650, 652)
        self.solo_renderer.draw(self.screen, scene_rect, self.scene_type, self.pa, self.pb, self.fonts)

        rx = 696
        rw = WIDTH - rx - 24
        q_card = pygame.Rect(rx, 104, rw, 168)
        pygame.draw.rect(self.screen, CARD_BG, q_card, border_radius=14)
        pygame.draw.rect(self.screen, ACCENT_BLUE, q_card, width=2, border_radius=14)

        self.screen.blit(self.fonts[14].render(f"CLASS {self.selected_class}  •  PROBLEM {self.q_num_str}  •  SCORE: {self.score}", True, ACCENT_CYAN), (q_card.x + 20, q_card.y + 14))
        draw_wrapped_text(self.screen, self.q_text, self.fonts[20], TEXT_MAIN, pygame.Rect(q_card.x + 20, q_card.y + 44, q_card.width - 40, 110))

        ans_box = pygame.Rect(rx, 304, rw, 76)
        pygame.draw.rect(self.screen, INNER_BG, ans_box, border_radius=14)
        pygame.draw.rect(self.screen, ACCENT_GREEN, ans_box, width=2, border_radius=14)
        disp_ans = "" if self.user_input == "_" else self.user_input
        a_val = self.fonts[34].render(f"ANSWER:  [ {disp_ans}_ ]", True, ACCENT_GREEN)
        self.screen.blit(a_val, a_val.get_rect(center=ans_box.center))

        btns = []
        keypad_rows = [
            [("1", ""), ("2", ""), ("3", ""), ("A", "HINT")],
            [("4", ""), ("5", ""), ("6", ""), ("B", "SOUND")],
            [("7", ""), ("8", ""), ("9", ""), ("C", "CLEAR")],
            [("*", "BACK"), ("0", ""), ("#", "CHEAT"), ("D", "SUBMIT")],
        ]
        for r_idx, row in enumerate(keypad_rows):
            for c_idx, (k_char, k_sub) in enumerate(row):
                bx = rx + 65 + c_idx * 96
                by = 406 + r_idx * 52
                lbl = f"{k_char}:{k_sub}" if k_sub else k_char
                b = Button((bx, by, 86, 44), lbl, font_size=14 if k_sub else 18)
                flashing = (self.last_pressed_key == k_char and time.time() < self.last_pressed_until)
                b.draw(self.screen, self.fonts, flash=flashing)
                btns.append((f"KEY_{k_char}", b))

        b_lcd = Button((rx, 692, 290, 52), "LCD-ONLY PROOF", color=(24, 38, 66), border=ACCENT_CYAN, text_color=ACCENT_CYAN, font_size=16)
        b_home = Button((rx + 310, 692, rw - 310, 52), "HOME MENU", font_size=16)
        b_lcd.draw(self.screen, self.fonts)
        b_home.draw(self.screen, self.fonts)
        btns.extend([("LCD_PROOF", b_lcd), ("HOME", b_home)])
        return btns

    def draw_class_select(self):
        self.screen.blit(self.fonts[34].render("SELECT CLASS (1 TO 12)", True, ACCENT_GOLD), (48, 106))
        btns = []
        for cls in range(1, 13):
            r, c = (cls - 1) // 4, (cls - 1) % 4
            rect = pygame.Rect(48 + c * 322, 175 + r * 148, 300, 128)
            b = Button(rect, "", font_size=20)
            b.draw(self.screen, self.fonts, active=(cls == self.selected_class))
            self.screen.blit(self.fonts[24].render(f"Class {cls}", True, ACCENT_CYAN), (rect.x + 18, rect.y + 14))
            draw_wrapped_text(self.screen, CLASS_TOPICS[cls], self.fonts[16], TEXT_MUTED, pygame.Rect(rect.x + 18, rect.y + 52, rect.width - 36, 66))
            btns.append((f"CLS_{cls}", b))
        b_home = Button((WIDTH - 200, 108, 152, 48), "HOME", font_size=18)
        b_home.draw(self.screen, self.fonts)
        btns.append(("HOME", b_home))
        return btns

    def draw_feedback(self):
        cx = WIDTH // 2
        card = pygame.Rect(cx - 430, 165, 860, 430)
        pygame.draw.rect(self.screen, CARD_BG, card, border_radius=18)
        pygame.draw.rect(self.screen, ACCENT_GREEN if self.feedback_ok else ACCENT_RED, card, width=3, border_radius=18)
        headline = f"GREAT JOB! +{self.feedback_delta} POINTS" if self.feedback_ok else f"ANSWER: {self.feedback_correct}"
        h_img = self.fonts[34].render(headline, True, ACCENT_GREEN if self.feedback_ok else ACCENT_RED)
        self.screen.blit(h_img, h_img.get_rect(center=(cx, 235)))
        why_box = pygame.Rect(card.x + 48, 295, card.width - 96, 150)
        pygame.draw.rect(self.screen, INNER_BG, why_box, border_radius=12)
        draw_wrapped_text(self.screen, f"WHY: {self.feedback_why}", self.fonts[20], TEXT_MAIN, pygame.Rect(why_box.x + 22, why_box.y + 22, why_box.width - 44, 110))
        b_next = Button((cx - 165, 480, 330, 64), "NEXT QUESTION (D)", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=20)
        b_next.draw(self.screen, self.fonts)
        return [("KEY_D", b_next)]

    def draw_result(self):
        cx = WIDTH // 2
        card = pygame.Rect(cx - 460, 125, 920, 560)
        pygame.draw.rect(self.screen, CARD_BG, card, border_radius=18)
        pygame.draw.rect(self.screen, ACCENT_GOLD, card, width=2, border_radius=18)
        t1 = self.fonts[34].render(f"SESSION COMPLETE — CLASS {self.selected_class}", True, ACCENT_GOLD)
        t2 = self.fonts[40].render(f"FINAL SCORE: {self.score}", True, ACCENT_GREEN)
        self.screen.blit(t1, t1.get_rect(center=(cx, 180)))
        self.screen.blit(t2, t2.get_rect(center=(cx, 245)))

        init_box = pygame.Rect(cx - 330, 330, 660, 110)
        pygame.draw.rect(self.screen, INNER_BG, init_box, border_radius=12)
        pygame.draw.rect(self.screen, BORDER_DARK, init_box, width=2, border_radius=12)
        self.screen.blit(self.fonts[15].render("3-LETTER INITIALS FOR LEADERBOARD:", True, TEXT_MUTED), (init_box.x + 22, init_box.y + 14))
        self.screen.blit(self.fonts[34].render(self.initials_buf, True, ACCENT_CYAN), (init_box.x + 26, init_box.y + 48))

        b_save = Button((init_box.right - 270, init_box.y + 42, 246, 50), "SAVED" if self.score_saved_this_round else "SAVE SCORE", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=16)
        b_save.draw(self.screen, self.fonts, active=self.score_saved_this_round)

        b_next_p = Button((cx - 340, 500, 320, 68), "NEXT PLAYER", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=20)
        b_home = Button((cx + 20, 500, 320, 68), "HOME MENU", font_size=20)
        b_next_p.draw(self.screen, self.fonts)
        b_home.draw(self.screen, self.fonts)
        return [("SAVE_LB", b_save), ("CLASS_SELECT", b_next_p), ("HOME", b_home)]

    def draw_lcd_proof(self):
        cx = WIDTH // 2
        box = pygame.Rect(cx - 420, 165, 840, 440)
        pygame.draw.rect(self.screen, CARD_BG, box, border_radius=18)
        pygame.draw.rect(self.screen, ACCENT_CYAN, box, width=2, border_radius=18)
        t1 = self.fonts[34].render("STANDALONE HARDWARE MODE", True, ACCENT_CYAN)
        t2 = self.fonts[20].render("Arduino Uno + 16x2 LCD running independently.", True, TEXT_MUTED)
        self.screen.blit(t1, t1.get_rect(center=(cx, 250)))
        self.screen.blit(t2, t2.get_rect(center=(cx, 315)))
        btn_back = Button((cx - 175, 460, 350, 68), "RESTORE LAPTOP DISPLAY", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=20)
        btn_back.draw(self.screen, self.fonts)
        return [("RESTORE", btn_back)]

    def draw_settings(self):
        self.screen.blit(self.fonts[34].render("SETTINGS", True, ACCENT_GOLD), (64, 112))
        btns = []
        b_snd = Button((64, 210, 320, 56), "SOUND: ON" if self.sound_on else "SOUND: OFF", font_size=18)
        b_scan = Button((64, 290, 320, 56), "RESCAN ARDUINO USB", font_size=18)
        b_back = Button((64, 370, 320, 56), "BACK TO HOME", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=18)
        for tag, b in [("TOGGLE_SND", b_snd), ("RECONNECT", b_scan), ("HOME", b_back)]:
            b.draw(self.screen, self.fonts)
            btns.append((tag, b))
        return btns

    def draw_editor(self):
        self.screen.blit(self.fonts[34].render("QUESTION EDITOR", True, ACCENT_GOLD), (48, 106))
        btns = []
        for cls in range(1, 13):
            b = Button((48 + (cls - 1) * 58, 175, 50, 40), str(cls), font_size=18)
            b.draw(self.screen, self.fonts, active=(self.ed_class == cls))
            btns.append((f"EDCLS_{cls}", b))
        field_defs = [("text", "Question:", 240, 70), ("answer", "Answer:", 325, 50), ("hint", "Hint:", 390, 50), ("why", "WHY:", 455, 60)]
        for key, label, y, h in field_defs:
            self.screen.blit(self.fonts[18].render(label, True, TEXT_MUTED), (48, y))
            box = pygame.Rect(220, y - 6, 980, h)
            active = (self.active_ed_field == key)
            pygame.draw.rect(self.screen, INNER_BG, box, border_radius=10)
            pygame.draw.rect(self.screen, ACCENT_GOLD if active else BORDER_DARK, box, width=2, border_radius=10)
            draw_wrapped_text(self.screen, self.ed_fields[key], self.fonts[18], TEXT_MAIN, pygame.Rect(box.x + 14, box.y + 10, box.width - 28, box.height - 16))
            btns.append((f"EDFIELD_{key}", Button(box, "")))
        b_save = Button((48, 550, 260, 56), "SAVE TO BANK", color=(20, 56, 42), border=ACCENT_GREEN, text_color=ACCENT_GREEN, font_size=18)
        b_home = Button((330, 550, 200, 56), "HOME MENU", font_size=18)
        b_save.draw(self.screen, self.fonts)
        b_home.draw(self.screen, self.fonts)
        btns.extend([("ED_SAVE", b_save), ("HOME", b_home)])
        return btns

    def run(self):
        running = True
        while running:
            dt = self.clock.tick(FPS) / 1000.0
            self.anim_t += dt
            self.solo_renderer.update(dt)

            for line in self.bridge.poll_lines():
                self.parse_arduino_line(line)

            self.screen.fill(BG_DARK)
            header_btns = self.draw_header()

            if self.lcd_only_proof:
                active_btns = self.draw_lcd_proof()
            elif self.ui_screen == "HOME":
                active_btns = self.draw_home()
            elif self.ui_screen == "PHONE_HUB":
                active_btns = self.draw_phone_hub()
            elif self.ui_screen == "ARENA_PLAY":
                active_btns = self.draw_arena_play()
            elif self.ui_screen == "CLASS_SELECT":
                active_btns = self.draw_class_select()
            elif self.ui_screen == "GAMEPLAY":
                active_btns = self.draw_gameplay()
            elif self.ui_screen == "FEEDBACK":
                active_btns = self.draw_feedback()
            elif self.ui_screen == "RESULT":
                active_btns = self.draw_result()
            elif self.ui_screen == "SETTINGS":
                active_btns = self.draw_settings()
            elif self.ui_screen == "EDITOR":
                active_btns = self.draw_editor()
            else:
                active_btns = self.draw_home()

            active_btns.extend(header_btns)

            if time.time() < self.status_banner_until and self.status_banner:
                toast = pygame.Rect(WIDTH // 2 - 340, HEIGHT - 54, 680, 38)
                pygame.draw.rect(self.screen, CARD_BG, toast, border_radius=10)
                pygame.draw.rect(self.screen, ACCENT_GOLD, toast, width=2, border_radius=10)
                t_img = self.fonts[18].render(self.status_banner, True, ACCENT_GOLD)
                self.screen.blit(t_img, t_img.get_rect(center=toast.center))

            pygame.display.flip()

            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if self.ui_screen == "EDITOR":
                        if event.key == pygame.K_BACKSPACE:
                            self.ed_fields[self.active_ed_field] = self.ed_fields[self.active_ed_field][:-1]
                        elif event.unicode and event.unicode.isprintable() and event.unicode != "|":
                            self.ed_fields[self.active_ed_field] += event.unicode
                    elif self.ui_screen == "RESULT":
                        if event.key == pygame.K_BACKSPACE:
                            self.initials_buf = self.initials_buf[:-1]
                        elif event.unicode and event.unicode.isalpha() and len(self.initials_buf) < 3:
                            self.initials_buf += event.unicode.upper()
                    else:
                        if event.key == pygame.K_ESCAPE:
                            self.lcd_only_proof = False
                            self.arena.launch_mode("LOBBY", self.selected_class)
                            self.ui_screen = "HOME"
                        elif event.unicode in "0123456789":
                            self.send_key_or_offline(event.unicode)
                        elif event.key in (pygame.K_RETURN, pygame.K_KP_ENTER):
                            self.send_key_or_offline("D")
                        elif event.key == pygame.K_BACKSPACE:
                            self.send_key_or_offline("C")
                        elif event.unicode.lower() == "a":
                            self.send_key_or_offline("A")

                for tag, btn in active_btns:
                    if btn.clicked(event):
                        self.handle_button(tag)

        self.bridge.disconnect()
        pygame.quit()
        sys.exit()

    def handle_button(self, tag):
        self.sfx.play("click", self.sound_on)
        if tag in ("PLAY_SOLO", "CLASS_SELECT"):
            self.ui_screen = "CLASS_SELECT"
            self.bridge.send("HOME")
        elif tag == "OPEN_PHONE_HUB":
            self.arena.url = f"http://{get_local_ip()}:{HTTP_PORT}"
            self.qr_surf = make_qr_surface(self.arena.url, size=196)
            self.arena.launch_mode("LOBBY", self.selected_class)
            self.ui_screen = "PHONE_HUB"
        elif tag == "LAUNCH_CANNON":
            self.arena.launch_mode("CANNON", self.selected_class)
            self.ui_screen = "ARENA_PLAY"
        elif tag == "LAUNCH_TUG":
            self.arena.launch_mode("TUGOFWAR", self.selected_class)
            self.ui_screen = "ARENA_PLAY"
        elif tag == "LAUNCH_JENGA":
            self.arena.launch_mode("JENGA", self.selected_class)
            self.ui_screen = "ARENA_PLAY"
        elif tag == "RESTART_ARENA":
            self.arena.launch_mode(self.arena.mode, self.selected_class)
            self.notify("Arena Round Restarted!")
        elif tag.startswith("ARENACLS_"):
            self.selected_class = int(tag.split("_")[1])
        elif tag == "HOME":
            self.lcd_only_proof = False
            self.arena.launch_mode("LOBBY", self.selected_class)
            self.ui_screen = "HOME"
            self.bridge.send("HOME")
        elif tag == "TOGGLE_SND":
            self.sound_on = not self.sound_on
        elif tag == "LCD_PROOF":
            self.lcd_only_proof = True
        elif tag == "RESTORE":
            self.lcd_only_proof = False
            self.bridge.send("PING")
        elif tag == "SETTINGS":
            self.ui_screen = "SETTINGS"
        elif tag == "EDITOR":
            self.ui_screen = "EDITOR"
        elif tag == "RECONNECT":
            if self.bridge.auto_connect():
                self.notify(f"Connected to {self.bridge.port_name}!")
            else:
                self.notify("No Arduino found.")
        elif tag.startswith("CLS_"):
            self.start_solo_session(int(tag.split("_")[1]))
        elif tag.startswith("KEY_"):
            self.send_key_or_offline(tag.split("_")[1])
        elif tag == "SAVE_LB" and not self.score_saved_this_round:
            self.save_leaderboard_entry(self.initials_buf, self.selected_class, self.score)
        elif tag.startswith("EDCLS_"):
            self.ed_class = int(tag.split("_")[1])
        elif tag.startswith("EDFIELD_"):
            self.active_ed_field = tag.split("_", 1)[1]
        elif tag == "ED_SAVE":
            try:
                self.custom_bank.append({
                    "class": self.ed_class,
                    "scene": self.ed_scene,
                    "pa": 10,
                    "pb": 5,
                    "answer": int(self.ed_fields["answer"] or "0"),
                    "text": self.ed_fields["text"].strip()[:90],
                    "hint": self.ed_fields["hint"].strip()[:50],
                    "why": self.ed_fields["why"].strip()[:60],
                })
                self.save_bank()
            except ValueError:
                self.notify("Answer must be a number!")


if __name__ == "__main__":
    TarkaKoshaApp().run()
