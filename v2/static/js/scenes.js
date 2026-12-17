/**
 * 60fps HTML5 Canvas Animations for TARKAKOSHA v2
 */

window.TKScenes = (function () {
  let t = 0;

  function drawSoloScene(canvas, solo) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const scene = solo.scene || 'SHOP';
    const pa = solo.pa || 0;
    const pb = solo.pb || 0;

    if (scene === 'SHOP') {
      // Wooden counter
      ctx.fillStyle = '#2a3652';
      ctx.beginPath();
      ctx.roundRect(60, h - 120, w - 120, 80, 12);
      ctx.fill();

      // Basket
      const bx = w / 2 - 90;
      const by = h - 175;
      ctx.fillStyle = '#b47d3a';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 180, by);
      ctx.lineTo(bx + 150, by + 55);
      ctx.lineTo(bx + 30, by + 55);
      ctx.closePath();
      ctx.fill();

      // Animated bouncing mangoes
      const count = Math.max(1, Math.min(15, pa));
      for (let i = 0; i < count; i++) {
        const mx = bx + 35 + (i % 5) * 28;
        const bounce = Math.sin(t * 3 + i * 0.5) * 4;
        const my = by - 10 - Math.floor(i / 5) * 18 + bounce;
        ctx.fillStyle = '#f5c042';
        ctx.beginPath();
        ctx.arc(mx, my, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (scene === 'TANK') {
      const tx = w / 2 - 140;
      const ty = 60;
      const tw = 280;
      const th = h - 130;
      const fillRatio = 0.62 + 0.06 * Math.sin(t * 2);
      const wh = th * fillRatio;

      // Water with sine wave surface
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, th, 14);
      ctx.clip();

      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      const topY = ty + th - wh;
      ctx.moveTo(tx, ty + th);
      for (let x = 0; x <= tw; x += 8) {
        const wave = Math.sin((x / 25) + t * 4) * 6;
        ctx.lineTo(tx + x, topY + wave);
      }
      ctx.lineTo(tx + tw, ty + th);
      ctx.closePath();
      ctx.fill();

      // Rising bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 8; i++) {
        const bx = tx + 30 + ((i * 37) % (tw - 60));
        const by = ty + th - (((t * 50 + i * 45) % wh));
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 3) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, th, 14);
      ctx.stroke();
    } else if (scene === 'CRICKET') {
      // Pitch
      ctx.fillStyle = '#143e2e';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(60, h / 2 - 70, w - 120, 140, 18);
      ctx.fill();
      ctx.stroke();

      // Stumps
      ctx.strokeStyle = '#f5c042';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(100, h / 2 - 30); ctx.lineTo(100, h / 2 + 30);
      ctx.moveTo(w - 100, h / 2 - 30); ctx.lineTo(w - 100, h / 2 + 30);
      ctx.stroke();

      // Ball with trail
      const u = (t * 0.7) % 1;
      const bx = 115 + u * (w - 230);
      const by = h / 2 - Math.abs(Math.sin(Math.PI * u)) * 80;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.arc(bx - 14, by + 4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (scene === 'TRAIN') {
      const trackY = h / 2 + 60;
      // Parallax poles
      ctx.strokeStyle = '#344466';
      ctx.lineWidth = 4;
      for (let i = 0; i < 10; i++) {
        const px = ((i * 90 - (t * 140) % 90) + w) % w;
        ctx.beginPath();
        ctx.moveTo(px, trackY - 120);
        ctx.lineTo(px, trackY);
        ctx.stroke();
      }
      // Track
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(30, trackY);
      ctx.lineTo(w - 30, trackY);
      ctx.stroke();

      // Train
      const u = (t * 0.28) % 1;
      const tx = 40 + u * (w - 220);
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.roundRect(tx, trackY - 62, 160, 52, 12);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(tx + 110, trackY - 50, 38, 22, 6);
      ctx.fill();
      // Wheels
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.arc(tx + 35, trackY - 8, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx + 125, trackY - 8, 11, 0, Math.PI * 2); ctx.fill();
    } else if (scene === 'ROCKET') {
      // ROCKET + Starfield
      ctx.fillStyle = '#94a3b8';
      for (let i = 0; i < 35; i++) {
        const sx = (i * 97) % w;
        const sy = ((i * 53 + t * 40) % h);
        ctx.fillRect(sx, sy, 2, 2);
      }
      const u = (t * 0.35) % 1;
      const rx = 80 + u * (w - 160);
      const ry = h - 90 - 4 * u * (1 - u) * (h - 200);

      // Exhaust
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(rx - 12, ry + 12, 10 + Math.sin(t * 25) * 4, 0, Math.PI * 2);
      ctx.fill();

      // Rocket body
      ctx.fillStyle = '#f5c042';
      ctx.beginPath();
      ctx.arc(rx, ry, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (scene === 'CLOCK') {
      const cx = w / 2, cy = h / 2, r = 130;
      ctx.fillStyle = '#141b2d';
      ctx.strokeStyle = '#f5c042';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6 - Math.PI / 2;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (r - 16), cy + Math.sin(ang) * (r - 16));
        ctx.lineTo(cx + Math.cos(ang) * (r - 6), cy + Math.sin(ang) * (r - 6));
        ctx.stroke();
      }
      const mAng = (t * 0.8) % (Math.PI * 2) - Math.PI / 2;
      const hAng = (t * 0.15) % (Math.PI * 2) - Math.PI / 2;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * (r - 30), cy + Math.sin(mAng) * (r - 30)); ctx.stroke();
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * (r - 55), cy + Math.sin(hAng) * (r - 55)); ctx.stroke();
    } else if (scene === 'GEOMETRY') {
      const bw = 240 + Math.sin(t * 1.5) * 20;
      const bh = 150 + Math.cos(t * 1.5) * 15;
      const bx = w / 2 - bw / 2, by = h / 2 - bh / 2;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5c042';
      ctx.font = '600 16px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(`L = ${pa}   |   W = ${pb}`, w / 2, by - 14);
    } else if (scene === 'NUMBERLINE') {
      const ly = h / 2 + 20;
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(60, ly); ctx.lineTo(w - 60, ly); ctx.stroke();
      for (let i = 0; i <= 10; i++) {
        const tx = 80 + i * ((w - 160) / 10);
        ctx.beginPath(); ctx.moveTo(tx, ly - 10); ctx.lineTo(tx, ly + 10); ctx.stroke();
      }
      const u = (t * 0.6) % 1;
      const hx = 80 + u * (w - 160);
      const hy = ly - 24 - Math.abs(Math.sin(Math.PI * u * 4)) * 38;
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.arc(hx, hy, 12, 0, Math.PI * 2); ctx.fill();
    } else if (scene === 'BALANCE') {
      const cx = w / 2, cy = h / 2 + 40;
      const tilt = Math.sin(t * 2) * 0.18;
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy + 70); ctx.lineTo(cx, cy - 40); ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy - 40);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-140, 0); ctx.lineTo(140, 0); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(-140, 30, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(140, 30, 22, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawArenaScene(canvas, arena) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (arena.mode === 'CANNON') {
      const cy = h / 2;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(110, cy, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.arc(w - 110, cy, 36, 0, Math.PI * 2); ctx.fill();

      const chestY = cy + Math.sin(t * 2.2) * 45;
      ctx.fillStyle = '#34260e';
      ctx.strokeStyle = '#f5c042';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(w / 2 - 70, chestY - 36, 140, 72, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5c042';
      ctx.font = 'bold 18px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText('CHEST +40', w / 2, chestY + 6);

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 20px Segoe UI';
      ctx.fillText(`CHEST: ${arena.chest_q}   |   SHIELD: ${arena.shield_q}`, w / 2, h - 30);
    } else if (arena.mode === 'TUGOFWAR') {
      const ropeY = h / 2;
      ctx.strokeStyle = '#cbae76';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(100, ropeY);
      ctx.lineTo(w - 100, ropeY);
      ctx.stroke();

      const bx = w / 2 + (arena.rope_pos / 10) * 320;
      const pulse = 38 + Math.sin(t * 10) * 5;
      ctx.fillStyle = '#161e30';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(bx, ropeY, pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 22px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(arena.tug_winner ? `${arena.tug_winner} WINS!` : `${arena.rope_pos.toFixed(1)}m`, bx, ropeY + 7);
    } else if (arena.mode === 'JENGA') {
      const blocks = arena.jenga_blocks || [];
      const baseY = h - 60;
      ctx.fillStyle = '#f5c042';
      ctx.font = 'bold 24px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(arena.jenga_last_move, w / 2, 42);

      blocks.forEach((val, idx) => {
        const bw = 180;
        const bh = 40;
        const wobble = arena.jenga_collapsed ? ((idx % 2 ? 1 : -1) * 90) : Math.sin(t * 4 + idx * 0.6) * (3 + idx);
        const bx = w / 2 - bw / 2 + wobble;
        const by = baseY - (idx + 1) * (bh + 6);
        ctx.fillStyle = arena.jenga_collapsed ? '#3a1820' : '#2c224c';
        ctx.strokeStyle = arena.jenga_collapsed ? '#ef4444' : '#a855f7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 18px Segoe UI';
        ctx.fillText(`BLOCK: ${val}`, w / 2 + wobble, by + 26);
      });
    }
  }

  function step(dt, state) {
    t += dt;
    if (!state) return;
    if (state.ui_screen === 'GAMEPLAY') {
      drawSoloScene(document.getElementById('sceneCanvas'), state.solo);
    } else if (state.ui_screen === 'ARENA_PLAY') {
      drawArenaScene(document.getElementById('arenaCanvas'), state.arena);
    }
  }

  return { step };
})();
