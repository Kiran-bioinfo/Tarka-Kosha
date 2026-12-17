/**
 * Crafted 60fps HTML5 Canvas Animations for TARKAKOSHA v2
 */

window.TKScenes = (function () {
  let t = 0;

  function drawGrid(ctx, w, h) {
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }

  function drawArrow(ctx, x1, y1, x2, y2, color) {
    const head = 8;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.4), y2 - head * Math.sin(ang - 0.4));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.4), y2 - head * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill();
  }

  function drawSoloScene(canvas, solo) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h);

    const scene = solo.scene || 'SHOP';
    const pa = solo.pa || 0;
    const pb = solo.pb || 0;

    if (scene === 'ROCKET') {
      // Starfield
      ctx.fillStyle = 'rgba(241, 245, 249, 0.35)';
      for (let i = 0; i < 36; i++) {
        ctx.fillRect((i * 97) % w, ((i * 53 + t * 18) % (h - 60)), 2, 2);
      }
      // Ground & launchpad
      ctx.fillStyle = '#141b2d';
      ctx.fillRect(0, h - 56, w, 56);
      ctx.fillStyle = '#334155';
      ctx.fillRect(56, h - 68, 64, 12);

      // Dotted parabolic trajectory
      ctx.strokeStyle = 'rgba(245, 192, 66, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const px = 88 + u * (w - 176);
        const py = h - 72 - 4 * u * (1 - u) * (h - 170);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Rocket position & tangent angle
      const u = (t * 0.25) % 1;
      const rx = 88 + u * (w - 176);
      const ry = h - 72 - 4 * u * (1 - u) * (h - 170);
      const dydu = -4 * (1 - 2 * u) * (h - 170);
      const dxdu = w - 176;
      const angle = Math.atan2(dydu, dxdu) + Math.PI / 2;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(angle);
      // Exhaust flame
      const fl = 16 + Math.sin(t * 28) * 6;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-7, 22); ctx.lineTo(7, 22); ctx.lineTo(0, 22 + fl); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.moveTo(-4, 22); ctx.lineTo(4, 22); ctx.lineTo(0, 22 + fl * 0.6); ctx.closePath(); ctx.fill();
      // Fins
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-20, 24); ctx.lineTo(-10, 20); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(20, 24); ctx.lineTo(10, 20); ctx.closePath(); ctx.fill();
      // Fuselage
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath(); ctx.roundRect(-12, -14, 24, 36, 4); ctx.fill();
      // Nose cone
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(12, -14); ctx.lineTo(0, -34); ctx.closePath(); ctx.fill();
      // Porthole
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

    } else if (scene === 'SHOP') {
      // Market counter
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(40, h - 110, w - 80, 76);
      ctx.fillStyle = '#334155';
      ctx.fillRect(30, h - 118, w - 60, 12);

      // Woven basket
      const bx = w / 2 - 110, by = h - 178;
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx + 220, by);
      ctx.lineTo(bx + 185, by + 60); ctx.lineTo(bx + 35, by + 60);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3; ctx.stroke();

      // Leafed mangoes
      const count = Math.max(1, Math.min(15, pa));
      for (let i = 0; i < count; i++) {
        const mx = bx + 42 + (i % 5) * 34;
        const bounce = Math.sin(t * 2.5 + i * 0.4) * 3;
        const my = by - 12 - Math.floor(i / 5) * 24 + bounce;
        ctx.fillStyle = '#f5c042';
        ctx.beginPath(); ctx.ellipse(mx, my, 13, 10, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.ellipse(mx + 6, my - 10, 6, 3, 0.5, 0, Math.PI * 2); ctx.fill();
      }

      // Price/Count tag
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(w / 2 - 90, h - 88, 180, 34, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5c042'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`A = ${pa}   |   B = ${pb}`, w / 2, h - 66);

    } else if (scene === 'TANK') {
      const tx = w / 2 - 130, ty = 56, tw = 260, th = h - 116;
      const fillRatio = 0.62 + 0.04 * Math.sin(t * 2);
      const wh = th * fillRatio;

      ctx.save();
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.clip();
      ctx.fillStyle = 'rgba(14, 165, 233, 0.78)';
      ctx.beginPath();
      const topY = ty + th - wh;
      ctx.moveTo(tx, ty + th);
      for (let x = 0; x <= tw; x += 8) {
        ctx.lineTo(tx + x, topY + Math.sin(x / 24 + t * 3.5) * 5);
      }
      ctx.lineTo(tx + tw, ty + th); ctx.closePath(); ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      for (let i = 0; i < 8; i++) {
        const bx = tx + 28 + ((i * 37) % (tw - 56));
        const by = ty + th - ((t * 45 + i * 40) % wh);
        ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.stroke();

      // Graduated liter ticks
      ctx.fillStyle = '#94a3b8'; ctx.font = '500 12px Segoe UI'; ctx.textAlign = 'right';
      for (let i = 1; i <= 4; i++) {
        const ly = ty + th - (th * i) / 5;
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(tx, ly); ctx.lineTo(tx + 16, ly); ctx.stroke();
        ctx.fillText(`${i * 20}%`, tx - 10, ly + 4);
      }

    } else if (scene === 'CRICKET') {
      const py = h / 2 - 65, ph = 130;
      ctx.fillStyle = '#143e2e'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(60, py, w - 120, ph, 14); ctx.fill(); ctx.stroke();
      // Crease lines
      ctx.strokeStyle = 'rgba(241,245,249,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(120, py + 16); ctx.lineTo(120, py + ph - 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w - 120, py + 16); ctx.lineTo(w - 120, py + ph - 16); ctx.stroke();
      // Stumps
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 4;
      for (let s = -8; s <= 8; s += 8) {
        ctx.beginPath(); ctx.moveTo(100, py + ph / 2 + s - 14); ctx.lineTo(100, py + ph / 2 + s + 14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w - 100, py + ph / 2 + s - 14); ctx.lineTo(w - 100, py + ph / 2 + s + 14); ctx.stroke();
      }
      // Ball + trail
      const u = (t * 0.65) % 1;
      const bx = 115 + u * (w - 230);
      const by = h / 2 - Math.abs(Math.sin(Math.PI * u)) * 75;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.beginPath(); ctx.arc(bx - 16, by + 5, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();

    } else if (scene === 'TRAIN') {
      const trackY = h / 2 + 64;
      // Sleepers
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      for (let x = 30; x < w - 30; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, trackY); ctx.lineTo(x, trackY + 10); ctx.stroke();
      }
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(24, trackY); ctx.lineTo(w - 24, trackY); ctx.stroke();

      const u = (t * 0.24) % 1;
      const tx = 40 + u * (w - 240);
      // Smokestack & puffs
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx + 128, trackY - 82, 16, 22);
      for (let p = 0; p < 3; p++) {
        const age = ((t * 1.5 + p * 0.33) % 1);
        ctx.fillStyle = `rgba(203, 213, 225, ${0.4 * (1 - age)})`;
        ctx.beginPath(); ctx.arc(tx + 136 - age * 45, trackY - 88 - age * 36, 8 + age * 10, 0, Math.PI * 2); ctx.fill();
      }
      // Locomotive body
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.roundRect(tx, trackY - 62, 165, 48, 8); ctx.fill();
      ctx.fillStyle = '#1e40af';
      ctx.beginPath(); ctx.roundRect(tx, trackY - 84, 64, 26, 6); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tx + 12, trackY - 78, 40, 16);
      // Rotating wheels
      [tx + 34, tx + 86, tx + 138].forEach((wx) => {
        ctx.fillStyle = '#f5c042';
        ctx.beginPath(); ctx.arc(wx, trackY - 12, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0d121e'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(t * 6) * 10, trackY - 12 + Math.sin(t * 6) * 10);
        ctx.lineTo(wx - Math.cos(t * 6) * 10, trackY - 12 - Math.sin(t * 6) * 10);
        ctx.stroke();
      });

    } else if (scene === 'CLOCK') {
      const cx = w / 2, cy = h / 2, r = 145;
      ctx.fillStyle = '#141b2d'; ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.font = '600 16px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) {
        const ang = (i * Math.PI) / 6 - Math.PI / 2;
        ctx.fillText(String(i), cx + Math.cos(ang) * (r - 24), cy + Math.sin(ang) * (r - 24));
      }
      const mAng = (t * 0.7) % (Math.PI * 2) - Math.PI / 2;
      const hAng = (t * 0.12) % (Math.PI * 2) - Math.PI / 2;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * (r - 42), cy + Math.sin(mAng) * (r - 42)); ctx.stroke();
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * (r - 68), cy + Math.sin(hAng) * (r - 68)); ctx.stroke();
      ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.textBaseline = 'alphabetic';

    } else if (scene === 'GEOMETRY') {
      const bw = 280, bh = 170;
      const bx = w / 2 - bw / 2, by = h / 2 - bh / 2;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill(); ctx.stroke();
      drawArrow(ctx, bx, by - 22, bx + bw, by - 22, '#f5c042');
      drawArrow(ctx, bx + bw + 22, by, bx + bw + 22, by + bh, '#f5c042');
      ctx.fillStyle = '#f5c042'; ctx.font = '600 15px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`L = ${pa}`, w / 2, by - 32);
      ctx.fillText(`W = ${pb}`, bx + bw + 56, h / 2 + 5);

    } else if (scene === 'NUMBERLINE') {
      const ly = h / 2 + 30;
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(60, ly); ctx.lineTo(w - 60, ly); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.font = '500 13px Segoe UI'; ctx.textAlign = 'center';
      for (let i = 0; i <= 10; i++) {
        const tx = 80 + i * ((w - 160) / 10);
        ctx.beginPath(); ctx.moveTo(tx, ly - 10); ctx.lineTo(tx, ly + 10); ctx.stroke();
        ctx.fillText(String(i * 2), tx, ly + 28);
      }
      const u = (t * 0.45) % 1;
      const hx = 80 + u * (w - 160);
      const hy = ly - 20 - Math.abs(Math.sin(Math.PI * u * 5)) * 44;
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.arc(hx, hy, 11, 0, Math.PI * 2); ctx.fill();

    } else if (scene === 'BALANCE') {
      const cx = w / 2, cy = h / 2 + 50;
      const tilt = Math.sin(t * 1.8) * 0.16;
      // Fulcrum
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.moveTo(cx - 28, cy + 75); ctx.lineTo(cx + 28, cy + 75); ctx.lineTo(cx, cy - 35); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.translate(cx, cy - 35);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.stroke();
      // Left pan & block
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-175, 48); ctx.moveTo(-150, 0); ctx.lineTo(-125, 48); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-180, 48, 60, 10);
      ctx.fillStyle = '#f5c042'; ctx.fillRect(-168, 24, 36, 24);
      // Right pan & block
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(125, 48); ctx.moveTo(150, 0); ctx.lineTo(175, 48); ctx.stroke();
      ctx.fillStyle = '#22c55e'; ctx.fillRect(120, 48, 60, 10);
      ctx.fillStyle = '#f5c042'; ctx.fillRect(132, 24, 36, 24);
      ctx.restore();
    }
  }

  function drawArenaScene(canvas, arena) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h);

    if (arena.mode === 'CANNON') {
      const cy = h / 2;
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(110, cy, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5c042'; ctx.beginPath(); ctx.arc(w - 110, cy, 36, 0, Math.PI * 2); ctx.fill();
      const chestY = cy + Math.sin(t * 2.2) * 45;
      ctx.fillStyle = '#34260e'; ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(w / 2 - 70, chestY - 36, 140, 72, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5c042'; ctx.font = '600 18px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('CHEST +40', w / 2, chestY + 6);
      ctx.fillStyle = '#f1f5f9'; ctx.font = '600 20px Segoe UI';
      ctx.fillText(`CHEST: ${arena.chest_q}   |   SHIELD: ${arena.shield_q}`, w / 2, h - 30);
    } else if (arena.mode === 'TUGOFWAR') {
      const ropeY = h / 2;
      ctx.strokeStyle = '#cbae76'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(100, ropeY); ctx.lineTo(w - 100, ropeY); ctx.stroke();
      const bx = w / 2 + (arena.rope_pos / 10) * 320;
      const pulse = 38 + Math.sin(t * 10) * 5;
      ctx.fillStyle = '#141b2d'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(bx, ropeY, pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1f5f9'; ctx.font = '600 22px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(arena.tug_winner ? `${arena.tug_winner} WINS` : `${arena.rope_pos.toFixed(1)}m`, bx, ropeY + 7);
    } else if (arena.mode === 'JENGA') {
      const blocks = arena.jenga_blocks || [];
      const baseY = h - 60;
      ctx.fillStyle = '#f5c042'; ctx.font = '600 22px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(arena.jenga_last_move, w / 2, 42);
      blocks.forEach((val, idx) => {
        const bw = 180, bh = 40;
        const wobble = arena.jenga_collapsed ? ((idx % 2 ? 1 : -1) * 90) : Math.sin(t * 4 + idx * 0.6) * (3 + idx);
        const bx = w / 2 - bw / 2 + wobble, by = baseY - (idx + 1) * (bh + 6);
        ctx.fillStyle = arena.jenga_collapsed ? '#3a1820' : '#1a2338';
        ctx.strokeStyle = arena.jenga_collapsed ? '#ef4444' : '#f5c042'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f1f5f9'; ctx.font = '600 18px Segoe UI';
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
