"""
Arduino Uno Serial Bridge for TARKAKOSHA v2.
"""

import time

try:
    import serial
    import serial.tools.list_ports
    HAS_SERIAL = True
except ImportError:
    HAS_SERIAL = False


class ArduinoBridge:
    def __init__(self):
        self.ser = None
        self.port_name = "NONE"
        self.connected = False
        self.available_ports = []
        self.serial_log = []
        self.refresh_ports()

    def _log(self, direction, msg):
        ts = time.strftime("%H:%M:%S")
        self.serial_log.append(f"[{ts}] {direction}: {msg}")
        if len(self.serial_log) > 50:
            self.serial_log.pop(0)

    def refresh_ports(self):
        if not HAS_SERIAL:
            self.available_ports = []
            return []
        self.available_ports = [p.device for p in serial.tools.list_ports.comports()]
        return self.available_ports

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
            self._log("SYS", f"Connected to {port}")
            self.send("PING")
            return True
        except Exception as e:
            self._log("ERR", f"Failed {port}: {e}")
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
                clean = msg.strip()
                self.ser.write((clean + "\n").encode("utf-8"))
                self._log("TX", clean)
            except Exception as e:
                self._log("ERR", f"TX failed: {e}")
                self.disconnect()

    def poll_lines(self):
        lines = []
        if not self.connected or not self.ser:
            return lines
        try:
            while self.ser.in_waiting > 0:
                raw = self.ser.readline().decode("utf-8", errors="ignore").strip()
                if raw:
                    self._log("RX", raw)
                    lines.append(raw)
        except Exception:
            self.disconnect()
        return lines
