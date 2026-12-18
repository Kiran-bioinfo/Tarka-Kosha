"""
Core Math, Solo Session, and 3-Game Arena Logic for TARKAKOSHA v2.
"""

import os
import json
import math
import time
import random
import socket
import threading

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BANK_FILE = os.path.join(BASE_DIR, "tarkakosha_bank.json")
SCORES_FILE = os.path.join(BASE_DIR, "tarkakosha_scores.json")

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
    {"class": 1, "scene": "SHOP", "pa": 15, "pb": 5, "answer": 20,
     "text": "Shop: Basket has 15 mangoes. Farmer adds 5 more. Total mangoes?",
     "hint": "Add 15 + 5.", "why": "15 + 5 = 20 mangoes."},
    {"class": 3, "scene": "CRICKET", "pa": 12, "pb": 4, "answer": 48,
     "text": "Cricket: 12 boundaries of 4 runs each. Total runs from boundaries?",
     "hint": "Multiply 12 x 4.", "why": "12 x 4 = 48 runs."},
    {"class": 5, "scene": "TANK", "pa": 80, "pb": 5, "answer": 16,
     "text": "Tank: 80 liters of water divided equally into 5 tanks. Liters per tank?",
     "hint": "Divide 80 by 5.", "why": "80 / 5 = 16 liters per tank."},
    {"class": 8, "scene": "TRAIN", "pa": 60, "pb": 3, "answer": 180,
     "text": "Train: Moving at 60 km/h for 3 hours. Total distance covered in km?",
     "hint": "Multiply speed 60 by time 3.", "why": "60 x 3 = 180 km."},
    {"class": 12, "scene": "ROCKET", "pa": 12, "pb": 10, "answer": 1729,
     "text": "Rocket: Smallest number expressible as sum of two cubes in two ways (1^3 + 12^3)?",
     "hint": "Compute 1 + 1728 (also 9^3 + 10^3).", "why": "1729 is the Hardy-Ramanujan Taxicab Number."},
]

DEFAULT_LEADERBOARD = {
    "Junior (1-4)": [{"name": "AAR", "cls": 3, "score": 95}, {"name": "DIY", "cls": 4, "score": 80}, {"name": "KAV", "cls": 2, "score": 65}],
    "Middle (5-8)": [{"name": "VSM", "cls": 7, "score": 120}, {"name": "PRN", "cls": 8, "score": 100}, {"name": "SID", "cls": 6, "score": 85}],
    "Senior (9-12)": [{"name": "RAM", "cls": 12, "score": 145}, {"name": "ANJ", "cls": 11, "score": 125}, {"name": "ROH", "cls": 10, "score": 105}],
}


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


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
        a, b = random.randint(2, 6), random.randint(1, 9)
        return f"{a}x + {b} = {a * x + b} -> x = ?", x
    elif band == 4:
        a = random.randint(6, 15)
        return f"{a}^2 - {a} = ?", a * a - a
    else:
        a = random.randint(2, 6)
        return f"d/dx({a}x^3) at x=2 -> ?", 3 * a * 4


class GameEngine:
    def __init__(self, bridge, port=8080):
        self.lock = threading.Lock()
        self.bridge = bridge
        self.port = port
        self.url = f"http://{get_local_ip()}:{port}/play"

        # UI & Solo State
        self.ui_screen = "HOME"
        self.sound_on = True
        self.cheat_active = False
        self.selected_class = 7
        self.selected_level = "Medium"
        self.q_num_str = "1/5"
        self.q_per_session = 5
        self.score = 0
        self.best_score = 0
        self.streak = 0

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

        self.standalone_ans = 20
        self.standalone_hint = "Add 15 + 5."
        self.standalone_why = "15 + 5 = 20 mangoes."
        self.standalone_q_idx = 0
        self.session_queue = []
        self.recent_texts = []

        self.custom_bank = self.load_bank()
        self.leaderboard = self.load_leaderboard()
        self.last_sfx = None

        # Arena State
        self.players = {}
        self.arena_mode = "LOBBY"
        self.cannon_chest_q = "Chest Target: 12 + 15 = ?"
        self.cannon_chest_ans = 27
        self.cannon_shield_q = "Shield Lock: 6 x 7 = ?"
        self.cannon_shield_ans = 42
        self.cannon_round = 1
        self.cannon_shots = []

        self.rope_pos = 0.0
        self.tug_winner = ""

        self.jenga_blocks = [12, 8, 15, 7, 10, 14, 9, 5]
        self.jenga_rule_type = "MULT10"
        self.jenga_turn_idx = 0
        self.jenga_turn_start = time.time()
        self.jenga_collapsed = False
        self.jenga_collapse_time = 0.0
        self.jenga_loser = ""
        self.jenga_last_move = "Pull or stack a block to hit a Multiple of 10!"

    def load_bank(self):
        if os.path.exists(BANK_FILE):
            try:
                with open(BANK_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return list(DEFAULT_CUSTOM_BANK)

    def save_bank(self):
        with open(BANK_FILE, "w", encoding="utf-8") as f:
            json.dump(self.custom_bank, f, indent=2)

    def load_leaderboard(self):
        if os.path.exists(SCORES_FILE):
            try:
                with open(SCORES_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass
        return json.loads(json.dumps(DEFAULT_LEADERBOARD))

    def save_leaderboard_entry(self, initials, cls, score):
        band = "Junior (1-4)" if cls <= 4 else ("Middle (5-8)" if cls <= 8 else "Senior (9-12)")
        entries = self.leaderboard.get(band, [])
        clean = (initials.strip().upper() or "PLY")[:3]
        entries.append({"name": clean, "cls": cls, "score": score})
        entries.sort(key=lambda x: x["score"], reverse=True)
        self.leaderboard[band] = entries[:5]
        with open(SCORES_FILE, "w", encoding="utf-8") as f:
            json.dump(self.leaderboard, f, indent=2)

    def _send_customq_to_arduino(self, q):
        if self.bridge.connected:
            text = str(q.get("text", "")).replace("|", "/")[:90]
            hint = str(q.get("hint", "")).replace("|", "/")[:50]
            why = str(q.get("why", "")).replace("|", "/")[:60]
            self.bridge.send(f"CUSTOMQ|{q['scene']}|{q['answer']}|{text}|{hint}|{why}")

    def _load_bank_question(self, q, push_arduino=True):
        self.scene_type = q.get("scene", "SHOP")
        self.pa = int(q.get("pa", 5))
        self.pb = int(q.get("pb", 5))
        self.q_text = q.get("text", "")
        self.standalone_ans = int(q.get("answer", 0))
        self.standalone_hint = q.get("hint", "")
        self.standalone_why = q.get("why", "")
        self.q_num_str = f"{self.standalone_q_idx}/{self.q_per_session}"
        self.user_input = "_"
        self.hint_msg = ""
        self.ui_screen = "GAMEPLAY"
        if push_arduino:
            self._send_customq_to_arduino(q)

    def start_solo_session(self, cls, level="Medium"):
        with self.lock:
            # Reload bank from disk if updated externally
            self.custom_bank = self.load_bank()
            self.selected_class = cls
            self.selected_level = level
            self.streak = 0
            self.score = 0
            self.standalone_q_idx = 1

            lvl_norm = level.strip().lower()
            # Strict class + level match first
            matching = [
                q for q in self.custom_bank
                if q.get("class") == cls and q.get("level", "Medium").strip().lower() == lvl_norm
            ]
            # Fallback ONLY within the exact same difficulty level (never mix Easy and Hard)
            if len(matching) < self.q_per_session:
                same_lvl_nearby = [
                    q for q in self.custom_bank
                    if q.get("class") != cls and q.get("level", "Medium").strip().lower() == lvl_norm
                ]
                same_lvl_nearby.sort(key=lambda q: (abs(q.get("class", cls) - cls), random.random()))
                matching = list(matching) + same_lvl_nearby

            if matching:
                # Prioritize questions not recently shown, while shuffling within fresh/seen tiers
                fresh = [q for q in matching if q["text"] not in self.recent_texts]
                seen_before = [q for q in matching if q["text"] in self.recent_texts]
                random.shuffle(fresh)
                random.shuffle(seen_before)
                candidates = fresh + seen_before

                # Pass 1: Pick unique questions with distinct 2D scenes so same scenario never repeats in one session
                used_texts = set()
                used_scenes = set()
                pool = []
                for q in candidates:
                    if len(pool) >= self.q_per_session:
                        break
                    if q["text"] not in used_texts and q.get("scene") not in used_scenes:
                        used_texts.add(q["text"])
                        used_scenes.add(q.get("scene"))
                        pool.append(q)

                # Pass 2: If still under q_per_session, allow scene reuse only with unique question text of same level
                for q in candidates:
                    if len(pool) >= self.q_per_session:
                        break
                    if q["text"] not in used_texts:
                        used_texts.add(q["text"])
                        pool.append(q)

                self.session_queue = pool[:self.q_per_session]
                for q in self.session_queue:
                    if q["text"] in self.recent_texts:
                        self.recent_texts.remove(q["text"])
                    self.recent_texts.append(q["text"])
                if len(self.recent_texts) > 30:
                    self.recent_texts = self.recent_texts[-30:]

                q = self.session_queue.pop(0)
                self._load_bank_question(q, push_arduino=True)
                if self.bridge.connected:
                    self.bridge.send(f"CLASS:{cls}")
                    if self.session_queue:
                        # Queue Q2 immediately for Arduino's next startNextQuestion()
                        self._send_customq_to_arduino(self.session_queue[0])
            else:
                self.session_queue = []
                self._gen_offline_question(cls)
                self.ui_screen = "GAMEPLAY"
                if self.bridge.connected:
                    self.bridge.send(f"CLASS:{cls}")

    def _gen_offline_question(self, cls):
        a = random.randint(3, 12) * cls
        b = random.randint(2, 9)
        self.scene_type = random.choice(["SHOP", "TANK", "CRICKET", "TRAIN", "ROCKET"])
        self.pa, self.pb = a, b
        self.standalone_ans = a + b
        self.q_text = f"{self.scene_type.title()}: Value A is {a}, Value B is {b}. Find A + B?"
        self.standalone_hint = f"Add {a} + {b}"
        self.standalone_why = f"{a} + {b} = {self.standalone_ans}"
        self.q_num_str = f"{self.standalone_q_idx}/{self.q_per_session}"
        self.q_dur = 30
        self.rem_sec = 30
        self.user_input = "_"
        self.hint_msg = ""

    def handle_key(self, k):
        if self.bridge.connected:
            self.bridge.send(f"KEY:{k}")
            return
        with self.lock:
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
                    self.ui_screen = "FEEDBACK"
            elif self.ui_screen == "FEEDBACK" and k in ("D", "*"):
                if self.standalone_q_idx >= self.q_per_session:
                    self.ui_screen = "RESULT"
                else:
                    self.standalone_q_idx += 1
                    if self.session_queue:
                        self._load_bank_question(self.session_queue.pop(0))
                    else:
                        self._gen_offline_question(self.selected_class)
                        self.ui_screen = "GAMEPLAY"

    def parse_arduino_line(self, line):
        with self.lock:
            if line.startswith("STATE:"):
                parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
                st = int(parts.get("STATE", 1))
                self.selected_class = int(parts.get("CLS", self.selected_class))
                self.q_num_str = parts.get("QIDX", self.q_num_str)
                self.score = int(parts.get("SCORE", self.score))
                self.best_score = int(parts.get("BEST", self.best_score))
                self.cheat_active = (parts.get("CHEAT", "0") == "1")
                self.sound_on = (parts.get("SND", "1") == "1")
                if self.ui_screen not in ("PHONE_HUB", "ARENA_PLAY"):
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
                self.selected_class = int(parts.get("CLS", self.selected_class))
                self.q_num_str = parts.get("QNUM", "1/5")
                self.q_dur = max(1, int(parts.get("DUR", 30)))
                self.rem_sec = self.q_dur
                # Advance Python bank queue when Arduino moves to Q2..Q5
                if self.q_num_str != "1/5" and self.session_queue:
                    q_cur = self.session_queue.pop(0)
                    self.standalone_q_idx += 1
                    self._load_bank_question(q_cur, push_arduino=False)
                    if self.session_queue:
                        self._send_customq_to_arduino(self.session_queue[0])
                elif self.q_num_str == "1/5" and self.q_text:
                    # Keep full pa, pb, and q_text from the curated Python question loaded for Q1
                    self.hint_msg = ""
                    self.user_input = "_"
                    self.ui_screen = "GAMEPLAY"
                else:
                    self.scene_type = parts.get("SCENE", "SHOP")
                    self.pa = int(parts.get("PA", 5))
                    self.pb = int(parts.get("PB", 5))
                    self.q_text = parts.get("TEXT", "")
                    self.hint_msg = ""
                    self.user_input = "_"
                    self.ui_screen = "GAMEPLAY"
            elif line.startswith("INPUT:"):
                self.user_input = line.split(":", 1)[1]
            elif line.startswith("TICK:"):
                self.rem_sec = int(line.split(":", 1)[1])
            elif line.startswith("HINT:"):
                self.hint_msg = line.split(":", 1)[1]
            elif line.startswith("ANS:"):
                parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
                self.feedback_ok = (parts.get("ANS", "NO") == "OK")
                self.streak = (self.streak + 1) if self.feedback_ok else 0
                self.feedback_delta = int(parts.get("DELTA", 0))
                self.feedback_correct = int(parts.get("CORRECT", 0))
                self.score = int(parts.get("SCORE", self.score))
                self.feedback_why = parts.get("WHY", "")
                self.ui_screen = "FEEDBACK"
            elif line.startswith("END|"):
                parts = dict(item.split(":", 1) for item in line.split("|") if ":" in item)
                self.score = int(parts.get("SCORE", self.score))
                self.best_score = int(parts.get("BEST", self.best_score))
                self.ui_screen = "RESULT"

    def register_player(self, pid, name):
        with self.lock:
            if pid not in self.players:
                if len(self.players) >= 8:
                    return
                team = "CYAN" if len(self.players) % 2 == 0 else "GOLD"
                qt, qa = gen_rapid_math(self.selected_class)
                self.players[pid] = {
                    "name": name, "team": team, "score": 0,
                    "q_text": qt, "q_ans": qa, "q_id": 1, "frozen_until": 0.0,
                }
            else:
                self.players[pid]["name"] = name

    def launch_arena_mode(self, mode_name, cls):
        with self.lock:
            self.arena_mode = mode_name
            self.selected_class = cls
            self.ui_screen = "PHONE_HUB" if mode_name == "LOBBY" else "ARENA_PLAY"
            for idx, p in enumerate(self.players.values()):
                p["score"] = 0
                p["team"] = "CYAN" if idx % 2 == 0 else "GOLD"
                p["frozen_until"] = 0.0
                qt, qa = gen_rapid_math(cls)
                p["q_text"], p["q_ans"] = qt, qa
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
        self.cannon_chest_q, self.cannon_chest_ans = gen_rapid_math(self.selected_class)
        self.cannon_shield_q, self.cannon_shield_ans = gen_rapid_math(self.selected_class)
        self.cannon_round += 1

    def handle_arena_action(self, pid, act, val_str):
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

            if self.arena_mode == "CANNON":
                if act == "CHEST":
                    if val == self.cannon_chest_ans:
                        p["score"] += 40
                        self.cannon_shots.append({"team": p["team"], "target": "CHEST", "t0": time.time()})
                        self._roll_cannon_targets()
                        return {"clear": True, "msg": "DIRECT HIT ON GOLDEN CHEST! +40 PTS"}
                    return {"clear": True, "msg": "Missed Chest! Recalculate target."}
                elif act == "SHIELD":
                    if val == self.cannon_shield_ans:
                        p["score"] += 25
                        self.cannon_shots.append({"team": p["team"], "target": "SHIELD", "t0": time.time()})
                        for oid, op in self.players.items():
                            if oid != pid and op["team"] != p["team"]:
                                op["frozen_until"] = time.time() + 5.0
                        self._roll_cannon_targets()
                        return {"clear": True, "msg": "OPPONENT SHIELD FROZEN FOR 5s! +25 PTS"}
                    return {"clear": True, "msg": "Shield lock deflected shot!"}

            elif self.arena_mode == "TUGOFWAR":
                if self.tug_winner:
                    return {"clear": True, "msg": f"{self.tug_winner} ALREADY WON!"}
                if val == p["q_ans"]:
                    p["score"] += 15
                    pull = -1.2 if p["team"] == "CYAN" else 1.2
                    self.rope_pos = max(-10.0, min(10.0, self.rope_pos + pull))
                    p["q_text"], p["q_ans"] = gen_rapid_math(self.selected_class)
                    p["q_id"] += 1
                    if self.rope_pos <= -9.5:
                        self.tug_winner = "TEAM CYAN"
                    elif self.rope_pos >= 9.5:
                        self.tug_winner = "TEAM GOLD"
                    return {"clear": True, "msg": f"YANKED ROPE 1m FOR TEAM {p['team']}!"}
                return {"clear": True, "msg": "Wrong! Rope slipped — try again!"}

            elif self.arena_mode == "JENGA":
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
                    return {"clear": True, "msg": f"SAFE! New Weight = {new_total} (+25 pts)"}
                else:
                    self.jenga_collapsed = True
                    self.jenga_collapse_time = time.time()
                    self.jenga_loser = f"{p['name']} (Weight {new_total} broke balance!)"
                    return {"clear": True, "msg": f"CRASH! {new_total} broke the tower rule!"}
            return {"clear": False, "msg": "Waiting for host..."}

    def get_snapshot(self):
        with self.lock:
            now = time.time()
            self.cannon_shots = [s for s in self.cannon_shots if now - s["t0"] < 0.8]
            return {
                "ui_screen": self.ui_screen,
                "arduino": {
                    "connected": self.bridge.connected,
                    "port": self.bridge.port_name,
                    "ports": self.bridge.available_ports,
                    "log": self.bridge.serial_log[-15:],
                },
                "solo": {
                    "cls": self.selected_class,
                    "level": self.selected_level,
                    "q_num": self.q_num_str,
                    "score": self.score,
                    "scene": self.scene_type,
                    "pa": self.pa,
                    "pb": self.pb,
                    "q_text": self.q_text,
                    "user_input": self.user_input,
                    "hint": self.hint_msg,
                    "rem_sec": self.rem_sec,
                    "feedback_ok": self.feedback_ok,
                    "feedback_delta": self.feedback_delta,
                    "feedback_correct": self.feedback_correct,
                    "feedback_why": self.feedback_why,
                },
                "arena": {
                    "url": self.url,
                    "mode": self.arena_mode,
                    "players": list(self.players.values()),
                    "chest_q": self.cannon_chest_q,
                    "shield_q": self.cannon_shield_q,
                    "shots": self.cannon_shots,
                    "rope_pos": self.rope_pos,
                    "tug_winner": self.tug_winner,
                    "jenga_blocks": self.jenga_blocks,
                    "jenga_rule": self.jenga_rule_type,
                    "jenga_collapsed": self.jenga_collapsed,
                    "jenga_loser": self.jenga_loser,
                    "jenga_last_move": self.jenga_last_move,
                    "jenga_turn_rem": max(0, 10 - int(now - self.jenga_turn_start)),
                },
                "leaderboard": self.leaderboard,
                "sound_on": self.sound_on,
                "cheat_active": self.cheat_active,
            }
