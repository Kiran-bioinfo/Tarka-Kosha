"""
TARKAKOSHA v2 — FastAPI + WebSocket Server
Run: python -m uvicorn v2.server:app --host 0.0.0.0 --port 8080
"""

import os
import io
import base64
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.responses import HTMLResponse, JSONResponse, FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from v2.arduino_bridge import ArduinoBridge
from v2.game_engine import GameEngine, CLASS_TOPICS

try:
    import qrcode
    HAS_QR = True
except ImportError:
    HAS_QR = False

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

bridge = ArduinoBridge()
bridge.auto_connect()
engine = GameEngine(bridge, port=8080)


class WSManager:
    def __init__(self):
        self.clients: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.clients.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.clients:
            self.clients.remove(ws)

    async def broadcast(self, data: dict):
        dead = []
        for ws in self.clients:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


ws_manager = WSManager()


async def serial_poll_loop():
    while True:
        lines = bridge.poll_lines()
        if lines:
            for line in lines:
                engine.parse_arduino_line(line)
            await ws_manager.broadcast(engine.get_snapshot())
        await asyncio.sleep(0.05)


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(serial_poll_loop())
    yield
    task.cancel()
    bridge.disconnect()


app = FastAPI(title="TARKAKOSHA v2", lifespan=lifespan)
os.makedirs(STATIC_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


# --- Page Routes ---
@app.get("/favicon.ico")
async def favicon():
    return Response(status_code=204)


@app.get("/", response_class=HTMLResponse)
async def serve_display():
    return FileResponse(os.path.join(STATIC_DIR, "index.html"))


@app.get("/admin", response_class=HTMLResponse)
async def serve_admin():
    return FileResponse(os.path.join(STATIC_DIR, "admin.html"))


@app.get("/play", response_class=HTMLResponse)
async def serve_play():
    return FileResponse(os.path.join(STATIC_DIR, "play.html"))


# --- WebSocket for Live Exhibition & Admin ---
@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws_manager.connect(ws)
    await ws.send_json(engine.get_snapshot())
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(ws)


# --- Display & Solo API ---
@app.get("/api/state")
async def get_state():
    return engine.get_snapshot()


@app.get("/api/topics")
async def get_topics():
    return CLASS_TOPICS


@app.get("/api/qr")
async def get_qr():
    if not HAS_QR:
        return {"url": engine.url, "qr_base64": None}
    img = qrcode.make(engine.url)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
    return {"url": engine.url, "qr_base64": f"data:image/png;base64,{b64}"}


@app.post("/api/solo/start/{cls}")
async def start_solo(cls: int, level: str = Query("Medium")):
    engine.start_solo_session(cls, level)
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}


@app.post("/api/solo/key/{k}")
async def send_key(k: str):
    engine.handle_key(k)
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}


@app.post("/api/screen/{name}")
async def set_screen(name: str):
    with engine.lock:
        engine.ui_screen = name
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}


# --- Phone Arena API ---
@app.get("/api/join")
async def arena_join(pid: str = Query(...), name: str = Query("PLAYER")):
    engine.register_player(pid[:12], name.strip().upper()[:10] or "PLAYER")
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}


@app.get("/api/action")
async def arena_action(pid: str = Query(...), act: str = Query(""), val: str = Query("")):
    res = engine.handle_arena_action(pid[:12], act, val)
    await ws_manager.broadcast(engine.get_snapshot())
    return res


@app.post("/api/arena/launch/{mode}/{cls}")
async def arena_launch(mode: str, cls: int):
    engine.launch_arena_mode(mode, cls)
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}


# --- Admin Hardware & Software Controls ---
class LcdMsg(BaseModel):
    line1: str = "TARKAKOSHA"
    line2: str = "MATH + IOT EXPO"


class QuestionItem(BaseModel):
    cls: int
    level: str = "Medium"
    scene: str
    pa: int = 10
    pb: int = 5
    answer: int
    text: str
    hint: str
    why: str


@app.post("/api/admin/arduino/reconnect")
async def admin_reconnect():
    ok = bridge.auto_connect()
    await ws_manager.broadcast(engine.get_snapshot())
    return {"connected": ok, "port": bridge.port_name, "ports": bridge.available_ports}


@app.post("/api/admin/arduino/cmd/{cmd}")
async def admin_cmd(cmd: str):
    bridge.send(cmd)
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True, "sent": cmd}


@app.post("/api/admin/lcd")
async def admin_lcd(msg: LcdMsg):
    bridge.send(f"MP|TICK|{msg.line1[:16]}|{msg.line2[:16]}")
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}


@app.get("/api/admin/bank")
async def admin_get_bank():
    return engine.custom_bank


@app.post("/api/admin/bank")
async def admin_add_question(q: QuestionItem):
    engine.custom_bank.append({
        "class": q.cls, "level": q.level, "scene": q.scene, "pa": q.pa, "pb": q.pb,
        "answer": q.answer, "text": q.text, "hint": q.hint, "why": q.why,
    })
    engine.save_bank()
    return {"ok": True, "count": len(engine.custom_bank)}


@app.post("/api/admin/leaderboard/save")
async def admin_save_lb(initials: str = "PLY", cls: int = 7, score: int = 0):
    engine.save_leaderboard_entry(initials, cls, score)
    await ws_manager.broadcast(engine.get_snapshot())
    return {"ok": True}
