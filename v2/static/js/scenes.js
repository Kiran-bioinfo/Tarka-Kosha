/**
 * Crafted 60fps HTML5 Canvas 2D Object & Character Animations for TARKAKOSHA v2
 */

window.TKScenes = (function () {
  let t = 0;

  function drawGrid(ctx, w, h) {
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, biDirectional = true) {
    const head = 7;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
    ctx.closePath(); ctx.fill();
    if (biDirectional) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + head * Math.cos(ang - 0.42), y1 + head * Math.sin(ang - 0.42));
      ctx.lineTo(x1 + head * Math.cos(ang + 0.42), y1 + head * Math.sin(ang + 0.42));
      ctx.closePath(); ctx.fill();
    }
  }

  function drawTag(ctx, x, y, text, borderCol = '#f5c042', textCol = '#f5c042') {
    ctx.font = '600 13px Segoe UI';
    const tw = Math.max(68, ctx.measureText(text).width + 24);
    ctx.fillStyle = 'rgba(13, 18, 30, 0.9)';
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 15, tw, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = textCol;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 5);
  }

  function drawApple(ctx, x, y, r = 11) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x - r * 0.25, y, r * 0.85, 0, Math.PI * 2);
    ctx.arc(x + r * 0.25, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.7); ctx.lineTo(x + 2, y - r * 1.15); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(x + 5, y - r * 0.95, 5, 2.5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.25, r * 0.22, 0, Math.PI * 2); ctx.fill();
  }

  function drawBanana(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -6, 14, 0.35, 2.35);
    ctx.stroke();
    ctx.fillStyle = '#713f12';
    ctx.beginPath(); ctx.arc(13, -1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawMango(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(-2, -2, 8, 5, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(7, -10, 6, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawOrange(ctx, x, y, r = 11) {
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(x, y - r + 1, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(x - 3, y - 3, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  function drawIsoBox(ctx, cx, cy, lx, ly, hz, colTop, colLeft, colRight, strokeCol) {
    const c30 = 0.866, s30 = 0.5;
    const p0 = { x: cx, y: cy };
    const pL = { x: cx - lx * c30, y: cy - lx * s30 };
    const pR = { x: cx + ly * c30, y: cy - ly * s30 };
    const pB = { x: pL.x + ly * c30, y: pL.y - ly * s30 };

    const t0 = { x: p0.x, y: p0.y - hz };
    const tL = { x: pL.x, y: pL.y - hz };
    const tR = { x: pR.x, y: pR.y - hz };
    const tB = { x: pB.x, y: pB.y - hz };

    // Left face
    ctx.fillStyle = colLeft;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(pL.x, pL.y); ctx.lineTo(tL.x, tL.y); ctx.lineTo(t0.x, t0.y); ctx.closePath(); ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 2; ctx.stroke(); }

    // Right face
    ctx.fillStyle = colRight;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(pR.x, pR.y); ctx.lineTo(tR.x, tR.y); ctx.lineTo(t0.x, t0.y); ctx.closePath(); ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 2; ctx.stroke(); }

    // Top face
    ctx.fillStyle = colTop;
    ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.lineTo(tL.x, tL.y); ctx.lineTo(tB.x, tB.y); ctx.lineTo(tR.x, tR.y); ctx.closePath(); ctx.fill();
    if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 2; ctx.stroke(); }

    return { p0, pL, pR, pB, t0, tL, tR, tB };
  }

  function drawSchoolBusUnit(ctx, bx, by, scale = 1, label = 'SCHOOL BUS') {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);
    const vib = Math.sin(t * 18) * 0.8;
    ctx.translate(0, vib);

    // Main yellow body (taller roof band for clean label clearance)
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.roundRect(0, -73, 220, 61, 10); ctx.fill();
    // Front hood
    ctx.fillStyle = '#eab308';
    ctx.beginPath(); ctx.roundRect(212, -46, 30, 34, 6); ctx.fill();
    // Black stripe
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, -33, 212, 5);
    // Windows
    for (let i = 0; i < 4; i++) {
      const wx = 18 + i * 42;
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.roundRect(wx, -56, 32, 19, 4); ctx.fill();
      // Little passenger silhouette
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.arc(wx + 16, -44, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Door
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(188, -56, 20, 40, 3); ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(191, -52, 14, 17);
    // Headlight
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(240, -26, 4, 0, Math.PI * 2); ctx.fill();
    // Label cleanly centered in top roof strip
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 10px Segoe UI';
    ctx.textAlign = 'center';
    ctx.fillText(label, 102, -61);

    // Wheels
    [46, 182].forEach(wx => {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(wx, -10, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(wx, -10, 6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function resolveScene(solo) {
    const raw = (solo.scene || 'SHOP').toUpperCase();
    const txt = (solo.q_text || '').toLowerCase();
    const direct = new Set([
      'STALL', 'BUS', 'BASKET', 'RABBIT', 'CRICKET', 'MARKET', 'WEIGHTS',
      'FENCE', 'BUCKET', 'BAKERY', 'TANK', 'LAWN', 'BUSFLEET', 'TRAIN',
      'CUBE', 'TANK3D', 'SUBMARINE', 'CLOCK', 'PARKPATH', 'WATCH', 'KITE',
      'SHIRT', 'DRUM', 'RHOMBUS', 'BRIDGE', 'TRIPARK', 'ROCKET', 'RATIOTRI',
      'TOWER', 'SECTOR', 'HANDSHAKE', 'SPORTS', 'OPTFENCE', 'ICECUBE',
      'COINS', 'BALLOONS', 'BOOKS', 'BIRDS', 'PLANT', 'ELEVATOR',
      'CIRCLE', 'CONE', 'DICE', 'GRAPH', 'THERMO'
    ]);
    if (direct.has(raw)) return raw;

    // Smart text fallback if a generic scene code (SHOP, GEOMETRY, NUMBERLINE, BALANCE) was used
    if (txt.includes('submarine')) return 'SUBMARINE';
    if (txt.includes('rabbit')) return 'RABBIT';
    if (txt.includes('kite')) return 'KITE';
    if (txt.includes('watch')) return 'WATCH';
    if (txt.includes('shirt')) return 'SHIRT';
    if (txt.includes('melting') || txt.includes('ice')) return 'ICECUBE';
    if (txt.includes('handshake')) return 'HANDSHAKE';
    if (txt.includes('football') || txt.includes('hockey')) return 'SPORTS';
    if (txt.includes('bridge')) return 'BRIDGE';
    if (txt.includes('rhombus')) return 'RHOMBUS';
    if (txt.includes('cylindrical') || txt.includes('drum')) return 'DRUM';
    if (txt.includes('buses')) return 'BUSFLEET';
    if (txt.includes('bus')) return 'BUS';
    if (txt.includes('cake') || txt.includes('pastr') || txt.includes('bakery')) return 'BAKERY';
    if (txt.includes('bucket')) return 'BUCKET';
    if (txt.includes('melon')) return 'MARKET';
    if (txt.includes('banana')) return 'STALL';
    if (txt.includes('orange')) return 'BASKET';
    if (txt.includes('tower') || txt.includes('elevation')) return 'TOWER';
    if (txt.includes('sector') || txt.includes('minute hand sweeps')) return 'SECTOR';
    if (txt.includes('walking path') || txt.includes('path inside')) return 'PARKPATH';
    if (txt.includes('heron') || txt.includes('13 m, 14 m')) return 'TRIPARK';
    if (txt.includes('3:4:5')) return 'RATIOTRI';
    if (txt.includes('40 m of fence') || txt.includes('maximum possible area')) return 'OPTFENCE';
    if (txt.includes('wooden cube') || txt.includes('cube has a side')) return 'CUBE';
    if (txt.includes('4m x 3m x 2m') || txt.includes('75% full')) return 'TANK3D';
    if (txt.includes('square garden')) return 'FENCE';
    if (txt.includes('lawn')) return 'LAWN';

    if (raw === 'SHOP') return 'BASKET';
    if (raw === 'GEOMETRY') return 'LAWN';
    if (raw === 'NUMBERLINE') return 'RABBIT';
    if (raw === 'BALANCE') return 'WEIGHTS';
    return 'BASKET';
  }

  function drawSoloScene(canvas, solo) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h);

    const scene = resolveScene(solo);
    const pa = solo.pa || 0;
    const pb = solo.pb || 0;
    const txt = (solo.q_text || '').toLowerCase();
    const cx = 420; // Shifted slightly right so left character stage (x: 40..150) is always clear

    if (scene === 'STALL') {
      // Fruit Stall: 7 Apples & 5 Bananas
      const sx = 200, sw = 450;
      // Posts
      ctx.fillStyle = '#78350f';
      ctx.fillRect(sx + 18, 120, 12, 240);
      ctx.fillRect(sx + sw - 30, 120, 12, 240);
      // Striped Awning
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(sx + i * 50, 95, 50, 34, [0, 0, 12, 12]);
        ctx.fill();
      }
      // Counter
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.roundRect(sx, 290, sw, 95, 8); ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(sx - 8, 282, sw + 16, 14);

      // Left crate: 7 Apples
      ctx.fillStyle = '#451a03';
      ctx.beginPath(); ctx.roundRect(sx + 36, 250, 165, 34, 6); ctx.fill();
      const nApples = Math.max(1, Math.min(10, pa || 7));
      for (let i = 0; i < nApples; i++) {
        const ax = sx + 60 + (i % 4) * 36;
        const ay = 242 - Math.floor(i / 4) * 24 + Math.sin(t * 2.5 + i) * 2;
        drawApple(ctx, ax, ay, 11);
      }
      drawTag(ctx, sx + 118, 338, `${pa} Apples`, '#ef4444', '#fca5a5');

      // Right crate: 5 Bananas
      ctx.fillStyle = '#451a03';
      ctx.beginPath(); ctx.roundRect(sx + 245, 250, 168, 34, 6); ctx.fill();
      const nBananas = Math.max(1, Math.min(8, pb || 5));
      for (let i = 0; i < nBananas; i++) {
        const bx = sx + 272 + (i % 3) * 44;
        const by = 244 - Math.floor(i / 3) * 24 + Math.sin(t * 2.5 + i + 1) * 2;
        drawBanana(ctx, bx, by);
      }
      drawTag(ctx, sx + 329, 338, `${pb} Bananas`, '#facc15', '#fde047');

    } else if (scene === 'BUS') {
      // School Bus at Bus Stop
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(150, 350, w - 170, 64);
      ctx.strokeStyle = '#cbd5e1'; ctx.setLineDash([16, 14]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(160, 382); ctx.lineTo(w - 30, 382); ctx.stroke();
      ctx.setLineDash([]);

      // Bus Stop Sign
      ctx.fillStyle = '#64748b'; ctx.fillRect(615, 220, 5, 130);
      ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(585, 195, 66, 30, 6); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.font = '700 11px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('BUS STOP', 618, 214);

      drawSchoolBusUnit(ctx, 220, 355, 1.15, 'SCHOOL BUS');

      const hasGetOn = txt.includes('get on');
      if (hasGetOn) {
        drawTag(ctx, 310, 185, `Start: ${pa} kids`, '#38bdf8', '#7dd3fc');
        drawTag(ctx, 455, 185, `-4 off  |  +${pb} on`, '#22c55e', '#86efac');
      } else {
        drawTag(ctx, 315, 185, `On Bus: ${pa} children`, '#facc15', '#fde047');
        drawTag(ctx, 490, 185, `${pb} get off →`, '#ef4444', '#fca5a5');
      }

    } else if (scene === 'BASKET') {
      // Fruit Basket: 8 Apples, 4 Mangoes, 3 Oranges
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(180, 330, 480, 65, 10); ctx.fill();

      const bx = cx - 135, by = 250, bw = 270, bh = 82;
      // Fruits nestled above rim
      for (let i = 0; i < 8; i++) {
        drawApple(ctx, bx + 44 + (i % 4) * 24, by - 12 - Math.floor(i / 4) * 22 + Math.sin(t * 2 + i) * 2, 10);
      }
      for (let i = 0; i < 4; i++) {
        drawMango(ctx, cx + (i % 2) * 28 - 10, by - 12 - Math.floor(i / 2) * 22 + Math.sin(t * 2.2 + i) * 2, 0.85);
      }
      for (let i = 0; i < 3; i++) {
        drawOrange(ctx, bx + bw - 72 + (i % 2) * 24, by - 12 - Math.floor(i / 2) * 22 + Math.sin(t * 2.4 + i) * 2, 10);
      }

      // Wicker basket front
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw - 36, by + bh); ctx.lineTo(bx + 36, by + bh);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3; ctx.stroke();
      // Weave lines
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)'; ctx.lineWidth = 1.5;
      for (let y = by + 16; y < by + bh; y += 16) {
        ctx.beginPath(); ctx.moveTo(bx + 18, y); ctx.lineTo(bx + bw - 18, y); ctx.stroke();
      }

      drawTag(ctx, 265, 362, '8 Apples', '#ef4444', '#fca5a5');
      drawTag(ctx, 420, 362, '4 Mangoes', '#f59e0b', '#fcd34d');
      drawTag(ctx, 575, 362, '3 Oranges', '#f97316', '#fdba74');

    } else if (scene === 'RABBIT') {
      // Rabbit hopping back 7 steps from 15 on Number Line
      const ly = 320, x0 = 175, x1 = 665;
      const maxN = 16;
      const stepPx = (x1 - x0) / maxN;

      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x0 - 12, ly); ctx.lineTo(x1 + 12, ly); ctx.stroke();

      ctx.font = '600 12px Segoe UI'; ctx.textAlign = 'center';
      for (let i = 0; i <= maxN; i++) {
        const tx = x0 + i * stepPx;
        ctx.strokeStyle = i === 15 ? '#22c55e' : '#64748b';
        ctx.lineWidth = i === 15 ? 3 : 2;
        ctx.beginPath(); ctx.moveTo(tx, ly - 8); ctx.lineTo(tx, ly + 8); ctx.stroke();
        ctx.fillStyle = i === 15 ? '#22c55e' : '#cbd5e1';
        ctx.fillText(String(i), tx, ly + 25);
      }

      // Backward hop direction arc from 15 without spoiling exact landing tick
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
      drawArrow(ctx, x0 + 15 * stepPx, ly - 54, x0 + 9.5 * stepPx, ly - 54, '#38bdf8', false);
      ctx.setLineDash([]);

      // Animated rabbit hopping back from 15 (shows first 3 hops then loops so student computes 15 - 7)
      const prog = ((t * 1.1) % 3);
      const curHop = Math.floor(prog);
      const frac = prog - curHop;
      const rx = x0 + (15 - prog) * stepPx;
      const ry = ly - 20 - Math.sin(Math.PI * frac) * 28;

      ctx.save();
      ctx.translate(rx, ry);
      // Fluffy tail
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(14, 2, 5, 0, Math.PI * 2); ctx.fill();
      // Body
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.ellipse(2, 0, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      // Head
      ctx.beginPath(); ctx.arc(-10, -7, 8, 0, Math.PI * 2); ctx.fill();
      // Long Ears
      ctx.beginPath(); ctx.ellipse(-11, -21, 3, 9, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-6, -21, 3, 9, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.ellipse(-11, -21, 1.4, 6, -0.2, 0, Math.PI * 2); ctx.fill();
      // Eye & nose
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-13, -8, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(-17, -6, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawTag(ctx, x0 + 15 * stepPx, 175, 'Start at 15', '#22c55e', '#86efac');
      drawTag(ctx, cx, 175, 'Hops back 7 steps (←)', '#38bdf8', '#7dd3fc');

    } else if (scene === 'CRICKET') {
      // Cricket Stadium Outfield, Pitch, Batsman Swing & Boundary
      ctx.fillStyle = '#14532d';
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx + 20, 260, 245, 145, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Tan Pitch
      ctx.fillStyle = '#d6b37c';
      ctx.beginPath(); ctx.roundRect(245, 232, 220, 56, 6); ctx.fill();
      // Stumps
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 3;
      for (let dy = -9; dy <= 9; dy += 9) {
        ctx.beginPath(); ctx.moveTo(265, 260 + dy - 10); ctx.lineTo(265, 260 + dy + 10); ctx.stroke();
      }

      // Batsman swinging bat
      const u = (t * 0.75) % 1;
      const swing = u < 0.25 ? -0.8 + (u / 0.25) * 1.9 : 1.1 - ((u - 0.25) / 0.75) * 0.6;
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.roundRect(280, 244, 16, 24, 4); ctx.fill();
      ctx.fillStyle = '#facc15'; // Helmet
      ctx.beginPath(); ctx.arc(288, 236, 8, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(292, 252);
      ctx.rotate(swing);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, -3, 28, 6);
      ctx.restore();

      // Ball flying to boundary rope
      const bx = 302 + u * 355;
      const by = 254 - Math.sin(Math.PI * u) * 72;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(302, 254); ctx.quadraticCurveTo(475, 165, bx, by); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(bx, by, 7, -0.6, 0.6); ctx.stroke();

      drawTag(ctx, cx + 20, 82, `${pa} Boundaries × ${pb} Runs Each`, '#22c55e', '#86efac');
      if (u > 0.82) drawTag(ctx, 610, 210, 'FOUR! (+4)', '#f5c042', '#fde047');

    } else if (scene === 'MARKET') {
      // Market: Mango ₹25 and Melon ₹48
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(185, 295, 470, 85, 10); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(175, 285, 490, 14);

      // Left Stand: Giant Ripe Mango
      const b1 = Math.sin(t * 2.5) * 3;
      drawMango(ctx, 305, 238 + b1, 2.4);
      drawTag(ctx, 305, 336, `Mango: ₹${pa}`, '#f59e0b', '#fcd34d');

      // Plus symbol
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 28px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('+', 420, 250);

      // Right Stand: Striped Green Melon
      const b2 = Math.sin(t * 2.5 + 1.2) * 3;
      const mx = 535, my = 236 + b2;
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.ellipse(mx, my, 46, 36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 3;
      for (let s = -22; s <= 22; s += 11) {
        ctx.beginPath(); ctx.ellipse(mx, my, 44, Math.abs(s) + 6, 0, 0, Math.PI * 2); ctx.stroke();
      }
      drawTag(ctx, 535, 336, `Melon: ₹${pb}`, '#22c55e', '#86efac');

    } else if (scene === 'WEIGHTS') {
      // Rice (15 kg) & Flour (18 kg) on Balance Scale vs 50 kg
      const scx = cx + 10, scy = 310;
      const tilt = 0.14 + Math.sin(t * 2) * 0.03; // Tilts right because 50 kg > 33 kg

      // Base & Fulcrum pillar
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(scx - 70, scy + 75, 140, 16, 6); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillRect(scx - 8, scy - 75, 16, 150);

      ctx.save();
      ctx.translate(scx, scy - 75);
      ctx.rotate(tilt);

      // Beam
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-165, 0); ctx.lineTo(165, 0); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();

      // Left Pan (keep upright)
      ctx.save();
      ctx.translate(-165, 0);
      ctx.rotate(-tilt);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-42, 70); ctx.moveTo(0, 0); ctx.lineTo(42, 70); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-52, 70, 104, 8);
      // Rice & Flour sacks
      ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.roundRect(-44, 30, 42, 40, 8); ctx.fill();
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.roundRect(2, 24, 44, 46, 8); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = '700 10px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('RICE', -23, 47); ctx.fillText(`${pa}kg`, -23, 61);
      ctx.fillStyle = '#fff';
      ctx.fillText('FLOUR', 24, 45); ctx.fillText(`${pb}kg`, 24, 59);
      ctx.restore();

      // Right Pan (50 kg iron weight)
      ctx.save();
      ctx.translate(165, 0);
      ctx.rotate(-tilt);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-42, 70); ctx.moveTo(0, 0); ctx.lineTo(42, 70); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-52, 70, 104, 8);
      // Iron 50 kg block
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 18, 10, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-28, 70); ctx.lineTo(-20, 20); ctx.lineTo(20, 20); ctx.lineTo(28, 70);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5c042'; ctx.font = '700 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('50 kg', 0, 52);
      ctx.restore();

      ctx.restore();

    } else if (scene === 'FENCE') {
      // Square Garden & Fence (side 9 m)
      const s = 210, gx = cx - s / 2, gy = 140;
      ctx.fillStyle = '#14532d';
      ctx.beginPath(); ctx.roundRect(gx, gy, s, s, 8); ctx.fill();

      // Flowers & grass inside garden
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const fx = gx + 45 + c * 60, fy = gy + 45 + r * 60;
          ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(fx, fy, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = (r + c) % 2 === 0 ? '#f43f5e' : '#facc15';
          ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Fence posts around all 4 sides
      ctx.fillStyle = '#b45309';
      for (let i = 0; i <= 4; i++) {
        const d = (s / 4) * i;
        ctx.fillRect(gx + d - 5, gy - 5, 10, 10);
        ctx.fillRect(gx + d - 5, gy + s - 5, 10, 10);
        ctx.fillRect(gx - 5, gy + d - 5, 10, 10);
        ctx.fillRect(gx + s - 5, gy + d - 5, 10, 10);
      }

      // Animated glowing wire wrapping perimeter
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 3.5;
      ctx.setLineDash([14, 6]); ctx.lineDashOffset = -t * 40;
      ctx.strokeRect(gx, gy, s, s);
      ctx.setLineDash([]);

      ctx.fillStyle = '#f5c042'; ctx.font = '600 15px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`${pa} m`, cx, gy - 16);
      ctx.fillText(`${pa} m`, cx, gy + s + 26);
      ctx.fillText(`${pa} m`, gx - 28, gy + s / 2 + 5);
      ctx.fillText(`${pa} m`, gx + s + 28, gy + s / 2 + 5);

    } else if (scene === 'BUCKET') {
      // 9 Water Buckets holding 15 L each
      const cols = 3, rows = 3;
      const startX = 275, startY = 125, gapX = 140, gapY = 112;
      let idx = 0;
      const total = Math.max(1, Math.min(9, pb || 9));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (idx >= total) break;
          const bx = startX + c * gapX, by = startY + r * gapY;
          // Handle
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(bx, by + 6, 24, Math.PI, 0); ctx.stroke();
          // Bucket body
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.moveTo(bx - 25, by + 6); ctx.lineTo(bx + 25, by + 6);
          ctx.lineTo(bx + 19, by + 56); ctx.lineTo(bx - 19, by + 56);
          ctx.closePath(); ctx.fill();
          // Water top ellipse
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.ellipse(bx, by + 7, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
          // Label
          ctx.fillStyle = '#f8fafc'; ctx.font = '700 12px Segoe UI'; ctx.textAlign = 'center';
          ctx.fillText(`${pa} L`, bx, by + 37);
          idx++;
        }
      }
      drawTag(ctx, cx, 70, `${pb} Buckets × ${pa} Litres Each`, '#38bdf8', '#7dd3fc');

    } else if (scene === 'BAKERY') {
      // Bakery Counter: Cake ₹275, 3 Pastries ₹45 each, Pay ₹500
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(175, 290, 495, 90, 10); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke();

      // 2-tier Cake on left
      const kx = 260, ky = 285;
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.roundRect(kx - 44, ky - 36, 88, 36, 6); ctx.fill();
      ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.roundRect(kx - 30, ky - 64, 60, 28, 6); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(kx, ky - 70, 6, 0, Math.PI * 2); ctx.fill();
      drawTag(ctx, kx, 336, 'Cake: ₹275', '#f472b6', '#fbcfe8');

      // 3 Pastries in center
      for (let i = 0; i < 3; i++) {
        const px = 385 + i * 44, py = 285;
        ctx.fillStyle = '#a16207';
        ctx.beginPath(); ctx.roundRect(px - 16, py - 28, 32, 28, 4); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px - 16, py - 16, 32, 5);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(px, py - 32, 4, 0, Math.PI * 2); ctx.fill();
      }
      drawTag(ctx, 429, 336, '3 Pastries × ₹45', '#f59e0b', '#fde68a');

      // ₹500 Note on right
      const ny = 225 + Math.sin(t * 2.5) * 4;
      ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(535, ny, 115, 56, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac'; ctx.font = '700 18px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('₹ 500', 592, ny + 34);
      drawTag(ctx, 592, 336, 'Paid: ₹500', '#22c55e', '#86efac');

    } else if (scene === 'TANK') {
      // 80 L Water Tank draining at 5 L/min
      const tx = cx - 115, ty = 74, tw = 200, th = 310;
      const drainCycle = 0.85 - ((t * 0.12) % 0.6);
      const wh = th * drainCycle;

      ctx.save();
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.clip();
      ctx.fillStyle = 'rgba(14, 165, 233, 0.8)';
      ctx.beginPath();
      const topY = ty + th - wh;
      ctx.moveTo(tx, ty + th);
      for (let x = 0; x <= tw; x += 8) {
        ctx.lineTo(tx + x, topY + Math.sin(x / 20 + t * 4) * 4);
      }
      ctx.lineTo(tx + tw, ty + th); ctx.closePath(); ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 12); ctx.stroke();

      // Graduated liter marks
      ctx.fillStyle = '#cbd5e1'; ctx.font = '600 12px Segoe UI'; ctx.textAlign = 'right';
      for (let i = 1; i <= 4; i++) {
        const ly = ty + th - (th * i) / 4;
        ctx.strokeStyle = 'rgba(241,245,249,0.4)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(tx, ly); ctx.lineTo(tx + 16, ly); ctx.stroke();
        ctx.fillText(`${Math.round((pa || 80) * (i / 4))} L`, tx - 10, ly + 4);
      }

      // Outlet pipe & pouring stream
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tx + tw, ty + th - 36, 34, 12);
      ctx.fillRect(tx + tw + 24, ty + th - 36, 12, 22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tx + tw + 26, ty + th - 14, 8, 42);
      drawTag(ctx, tx + tw + 75, ty + th - 52, `-${pb} L / min`, '#f5c042', '#fde047');

    } else if (scene === 'LAWN') {
      // Rectangular Lawn 18 m x 12 m
      const lw = 300, lh = 200;
      const lx = cx - lw / 2, ly = 145;
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.roundRect(lx, ly, lw, lh, 6); ctx.fill();
      // Mower stripes / unit grid
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(lx + (lw / 6) * i, ly); ctx.lineTo(lx + (lw / 6) * i, ly + lh); ctx.stroke();
      }
      for (let j = 1; j < 4; j++) {
        ctx.beginPath(); ctx.moveTo(lx, ly + (lh / 4) * j); ctx.lineTo(lx + lw, ly + (lh / 4) * j); ctx.stroke();
      }
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
      ctx.strokeRect(lx, ly, lw, lh);

      drawArrow(ctx, lx, ly - 22, lx + lw, ly - 22, '#f5c042');
      drawArrow(ctx, lx + lw + 24, ly, lx + lw + 24, ly + lh, '#f5c042');
      ctx.fillStyle = '#f5c042'; ctx.font = '600 15px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`Length = ${pa} m`, cx, ly - 32);
      ctx.fillText(`${pb} m`, lx + lw + 54, ly + lh / 2 + 5);
      ctx.fillStyle = '#dcfce7'; ctx.font = '600 16px Segoe UI';
      ctx.fillText('Area = Length × Width', cx, ly + lh / 2 + 6);

    } else if (scene === 'BUSFLEET') {
      // 285 Students -> Buses of 32 seats each (without spoiling exact bus count 9)
      drawTag(ctx, cx, 72, `${pa} Students  ÷  ${pb} Seats per Bus`, '#facc15', '#fde047');
      drawSchoolBusUnit(ctx, 200, 225, 0.78, `${pb} SEATS`);
      drawSchoolBusUnit(ctx, 435, 225, 0.78, `${pb} SEATS`);
      drawSchoolBusUnit(ctx, 200, 345, 0.78, `${pb} SEATS`);
      // Dashed "?" Bus Slot
      ctx.strokeStyle = '#f5c042'; ctx.setLineDash([7, 6]); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(435, 288, 188, 56, 10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fde047'; ctx.font = '700 15px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('How Many Buses?', 529, 321);

    } else if (scene === 'TRAIN') {
      // Express Train on Track
      const trackY = 320;
      for (let i = 0; i < 9; i++) {
        const px = 160 + ((i * 70 - (t * 120) % 70 + 560) % 540);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px, trackY - 120); ctx.lineTo(px, trackY); ctx.stroke();
      }
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      for (let x = 160; x < w - 24; x += 24) {
        ctx.beginPath(); ctx.moveTo(x, trackY); ctx.lineTo(x, trackY + 10); ctx.stroke();
      }
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(155, trackY); ctx.lineTo(w - 20, trackY); ctx.stroke();

      const u = (t * 0.24) % 1;
      const tx = 175 + u * 260;

      // Passenger coach behind locomotive
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.roundRect(tx - 115, trackY - 58, 105, 44, 6); ctx.fill();
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(tx - 103 + wIdx * 30, trackY - 48, 20, 14);
      }
      // Coupling
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tx - 10, trackY - 26); ctx.lineTo(tx, trackY - 26); ctx.stroke();

      // Smokestack & puffs
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx + 122, trackY - 82, 15, 22);
      for (let p = 0; p < 4; p++) {
        const age = ((t * 1.6 + p * 0.25) % 1);
        ctx.fillStyle = `rgba(226, 232, 240, ${0.42 * (1 - age)})`;
        ctx.beginPath(); ctx.arc(tx + 129 - age * 55, trackY - 88 - age * 38, 7 + age * 12, 0, Math.PI * 2); ctx.fill();
      }
      // Locomotive
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.roundRect(tx, trackY - 62, 155, 48, 8); ctx.fill();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.roundRect(tx, trackY - 84, 58, 26, 6); ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(tx + 10, trackY - 78, 36, 15);

      [tx - 88, tx - 36, tx + 32, tx + 82, tx + 130].forEach(wx => {
        ctx.fillStyle = '#f5c042';
        ctx.beginPath(); ctx.arc(wx, trackY - 12, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(t * 8) * 9, trackY - 12 + Math.sin(t * 8) * 9);
        ctx.lineTo(wx - Math.cos(t * 8) * 9, trackY - 12 - Math.sin(t * 8) * 9);
        ctx.stroke();
      });

      const info = pa >= 200 ? `Route: ${pa} km  |  +${pb} km/h → -1 hr` : `Speed: ${pa} km/h  |  Time: 3.5 hrs`;
      drawTag(ctx, cx + 20, 385, info, '#38bdf8', '#7dd3fc');

    } else if (scene === 'CUBE') {
      // 3D Isometric Wooden Cube (side 8 cm)
      const s = 115;
      const pts = drawIsoBox(ctx, cx + 10, 345, s, s, s, '#d97706', '#b45309', '#92400e', '#fde68a');
      drawArrow(ctx, pts.p0.x, pts.p0.y + 18, pts.pR.x, pts.pR.y + 18, '#f5c042');
      drawArrow(ctx, pts.p0.x, pts.p0.y + 18, pts.pL.x, pts.pL.y + 18, '#f5c042');
      drawArrow(ctx, pts.pR.x + 18, pts.pR.y, pts.tR.x + 18, pts.tR.y, '#f5c042');
      ctx.fillStyle = '#fde047'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`${pa} cm`, (pts.p0.x + pts.pR.x) / 2 + 16, (pts.p0.y + pts.pR.y) / 2 + 34);
      ctx.fillText(`${pa} cm`, (pts.p0.x + pts.pL.x) / 2 - 16, (pts.p0.y + pts.pL.y) / 2 + 34);
      ctx.fillText(`${pa} cm`, pts.pR.x + 48, (pts.pR.y + pts.tR.y) / 2 + 5);
      drawTag(ctx, cx + 10, 82, `Wooden Cube: ${pa} cm × ${pa} cm × ${pa} cm`, '#f59e0b', '#fde68a');

    } else if (scene === 'TANK3D') {
      // 3D Rectangular Water Tank (4m x 3m x 2m, 75% full)
      const lx = 135, ly = 105, hz = 110;
      const waterH = hz * 0.75 + Math.sin(t * 2.5) * 3;
      // Inner 75% water prism
      drawIsoBox(ctx, cx + 10, 355, lx, ly, waterH, 'rgba(56, 189, 248, 0.75)', 'rgba(14, 165, 233, 0.65)', 'rgba(2, 132, 199, 0.7)', null);
      // Outer glass tank wireframe
      const pts = drawIsoBox(ctx, cx + 10, 355, lx, ly, hz, 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0.03)', '#38bdf8');
      ctx.fillStyle = '#7dd3fc'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('4 m', (pts.p0.x + pts.pL.x) / 2 - 16, (pts.p0.y + pts.pL.y) / 2 + 24);
      ctx.fillText('3 m', (pts.p0.x + pts.pR.x) / 2 + 16, (pts.p0.y + pts.pR.y) / 2 + 24);
      ctx.fillText('2 m', pts.pR.x + 30, (pts.pR.y + pts.tR.y) / 2);
      drawTag(ctx, cx + 10, 74, '4 m × 3 m × 2 m Tank  (75% Full)', '#38bdf8', '#7dd3fc');

    } else if (scene === 'SUBMARINE') {
      // Submarine 120 m below sea level rising 45 m
      const seaY = 92;
      // Deep ocean water below sea level
      const grad = ctx.createLinearGradient(0, seaY, 0, h);
      grad.addColorStop(0, 'rgba(14, 116, 144, 0.45)');
      grad.addColorStop(1, 'rgba(8, 47, 73, 0.75)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, seaY, w, h - seaY);

      // Wavy Sea Level (0 m)
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 10) {
        const wy = seaY + Math.sin(x / 24 + t * 3) * 4;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc'; ctx.font = '600 13px Segoe UI'; ctx.textAlign = 'left';
      ctx.fillText('Sea Level (0 m)', 170, seaY - 12);

      // Vertical Depth Scale on right (skip 0m so it doesn't collide with wavy sea line)
      const gx = 645, y120 = 390;
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(gx, seaY + 14); ctx.lineTo(gx, y120 + 10); ctx.stroke();
      [30, 60, 90, 120].forEach(d => {
        const dy = seaY + (d / 120) * (y120 - seaY);
        ctx.strokeStyle = d === 120 ? '#ef4444' : '#94a3b8';
        ctx.beginPath(); ctx.moveTo(gx - 8, dy); ctx.lineTo(gx + 8, dy); ctx.stroke();
        ctx.fillStyle = d === 120 ? '#fca5a5' : '#cbd5e1';
        ctx.textAlign = 'right';
        ctx.fillText(`-${d} m`, gx - 14, dy + 4);
      });

      // Submarine rising smoothly from -120 m by +45 m
      const riseProg = (Math.sin(t * 1.4 - Math.PI / 2) + 1) / 2; // 0 -> 1 -> 0
      const yTarget = seaY + (75 / 120) * (y120 - seaY);
      const subY = y120 - riseProg * (y120 - yTarget);
      const subX = 390;

      // Dashed start line at -120 m & upward arrow
      ctx.strokeStyle = 'rgba(245, 192, 66, 0.35)'; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(240, y120); ctx.lineTo(gx - 10, y120); ctx.stroke();
      ctx.setLineDash([]);
      drawArrow(ctx, 545, y120, 545, yTarget, '#22c55e', false);
      ctx.fillStyle = '#86efac'; ctx.font = '600 13px Segoe UI'; ctx.textAlign = 'left';
      ctx.fillText(`+${pb} m ↑`, 554, (y120 + yTarget) / 2 + 4);

      // Draw Yellow/Steel Submarine
      ctx.save();
      ctx.translate(subX, subY);
      // Spinning propeller & bubbles
      for (let b = 0; b < 5; b++) {
        const age = (t * 2 + b * 0.2) % 1;
        ctx.fillStyle = `rgba(186, 230, 253, ${0.5 * (1 - age)})`;
        ctx.beginPath(); ctx.arc(-95 - age * 40, Math.sin(t * 6 + b) * 6 - age * 18, 3 + age * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-90, -4, 12, 8);
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.ellipse(-92, 0, 3, 12 * Math.abs(Math.sin(t * 15)) + 3, 0, 0, Math.PI * 2); ctx.fill();

      // Conning tower & periscope
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(6, -42); ctx.lineTo(16, -42); ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.beginPath(); ctx.roundRect(-18, -32, 42, 18, 6); ctx.fill();

      // Hull
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 82, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Portholes
      [-32, 0, 32].forEach(px => {
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(px, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(px, 0, 5.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

    } else if (scene === 'CLOCK') {
      // Clock Angle at 4:00 (120 deg obtuse angle)
      const r = 142, cy = 245;
      const hr = pa || 4;
      const mAng = -Math.PI / 2; // 12 o'clock
      const hAng = -Math.PI / 2 + (hr * Math.PI) / 6; // 4 o'clock

      ctx.fillStyle = '#141b2d'; ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Highlighted angle wedge between 12 and 4
      ctx.fillStyle = `rgba(245, 192, 66, ${0.18 + Math.sin(t * 3) * 0.05})`;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 78, mAng, hAng); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 52, mAng, hAng); ctx.stroke();

      ctx.fillStyle = '#cbd5e1'; ctx.font = '600 16px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) {
        const ang = (i * Math.PI) / 6 - Math.PI / 2;
        ctx.fillText(String(i), cx + Math.cos(ang) * (r - 24), cy + Math.sin(ang) * (r - 24));
      }
      ctx.textBaseline = 'alphabetic';

      // Hands
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * (r - 36), cy + Math.sin(mAng) * (r - 36)); ctx.stroke();
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * (r - 60), cy + Math.sin(hAng) * (r - 60)); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();

      drawTag(ctx, cx, 428, `Time: ${hr}:00  |  Angle θ = ?°`, '#f5c042', '#fde047');

    } else if (scene === 'PARKPATH') {
      // 30 m x 20 m Park with 2 m wide inner walking path
      const ow = 330, oh = 220, pad = 26;
      const ox = cx - ow / 2, oy = 135;
      // Outer walking path (sandstone)
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(ox, oy, ow, oh, 6); ctx.fill(); ctx.stroke();

      // Animated dashed walking track inside the path
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.setLineDash([8, 8]); ctx.lineDashOffset = -t * 25;
      ctx.strokeRect(ox + pad / 2, oy + pad / 2, ow - pad, oh - pad);
      ctx.setLineDash([]);

      // Inner green lawn (26 m x 16 m)
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
      ctx.strokeRect(ox + pad, oy + pad, ow - pad * 2, oh - pad * 2);
      ctx.fillRect(ox + pad, oy + pad, ow - pad * 2, oh - pad * 2);

      ctx.fillStyle = '#dcfce7'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('Inner Lawn (26 m × 16 m)', cx, oy + oh / 2 + 5);
      drawArrow(ctx, ox, oy - 18, ox + ow, oy - 18, '#f5c042');
      drawArrow(ctx, ox + ow + 18, oy, ox + ow + 18, oy + oh, '#f5c042');
      ctx.fillStyle = '#fde047';
      ctx.fillText(`${pa} m`, cx, oy - 26);
      ctx.fillText(`${pb} m`, ox + ow + 44, oy + oh / 2 + 5);
      drawTag(ctx, cx, 395, '2 m Wide Inner Walking Path Area = ?', '#f59e0b', '#fde68a');

    } else if (scene === 'WATCH') {
      // Wristwatch Profit: CP ₹800 -> SP ₹960
      const wy = 240;
      // Leather straps
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.roundRect(cx - 26, wy - 135, 52, 270, 10); ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - 21, wy - 128, 42, 256);

      // Watch case & crown
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx + 58, wy - 8, 10, 16);
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.arc(cx, wy, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(cx, wy, 52, 0, Math.PI * 2); ctx.fill();

      // Watch hands
      const secA = t * 1.5 - Math.PI / 2;
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(cx, wy); ctx.lineTo(cx - 18, wy - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, wy); ctx.lineTo(cx + 28, wy - 18); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, wy); ctx.lineTo(cx + Math.cos(secA) * 42, wy + Math.sin(secA) * 42); ctx.stroke();

      drawTag(ctx, 250, 240, `Cost (CP): ₹${pa}`, '#38bdf8', '#7dd3fc');
      drawTag(ctx, 595, 240, `Sell (SP): ₹${pb}`, '#22c55e', '#86efac');
      drawTag(ctx, cx, 420, 'Profit % = ((SP - CP) / CP) × 100', '#f5c042', '#fde047');

    } else if (scene === 'KITE') {
      // Kite flying 12 m high & 5 m horizontally
      const gx = 270, gy = 370;
      const kx = 525 + Math.sin(t * 2.2) * 6, ky = 135 + Math.cos(t * 2.6) * 6;

      // Ground
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(160, gy); ctx.lineTo(660, gy); ctx.stroke();

      // Right triangle dashed legs
      ctx.strokeStyle = '#38bdf8'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(kx, gy); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.setLineDash([]);
      // Right-angle box
      ctx.strokeRect(kx - 14, gy - 14, 14, 14);

      // Taut Kite String (Hypotenuse)
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(kx, ky); ctx.stroke();

      // Diamond Kite + fluttering tail
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(0.2 + Math.sin(t * 3) * 0.06);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(26, 0); ctx.lineTo(0, 38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-26, 0); ctx.lineTo(0, 38); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 38); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke();
      // Tail ribbon
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 38);
      ctx.quadraticCurveTo(14 * Math.sin(t * 5), 58, -10 * Math.cos(t * 4), 80);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#7dd3fc'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`Base = ${pb} m`, (gx + kx) / 2, gy + 24);
      ctx.fillText(`Height = ${pa} m`, kx + 58, (ky + gy) / 2);
      ctx.fillStyle = '#fde047';
      ctx.fillText('String = ? m', (gx + kx) / 2 - 42, (gy + ky) / 2 - 14);

    } else if (scene === 'SHIRT') {
      // Two-Step Sale Shirt on Hanger (₹500, +20%, -10%)
      const sx = cx - 40, sy = 155;
      const sway = Math.sin(t * 2) * 0.03;
      // Boutique rack bar
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(220, 95); ctx.lineTo(620, 95); ctx.stroke();

      ctx.save();
      ctx.translate(sx, 95);
      ctx.rotate(sway);
      // Hanger hook & wood shoulders
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 8, 8, Math.PI, 0); ctx.moveTo(8, 8); ctx.lineTo(0, 24); ctx.stroke();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-55, 48); ctx.lineTo(0, 24); ctx.lineTo(55, 48); ctx.stroke();

      // Shirt silhouette
      ctx.fillStyle = '#2563eb';
      ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-55, 48); ctx.lineTo(-98, 92); ctx.lineTo(-76, 114); ctx.lineTo(-52, 92);
      ctx.lineTo(-52, 220); ctx.lineTo(52, 220); ctx.lineTo(52, 92);
      ctx.lineTo(76, 114); ctx.lineTo(98, 92); ctx.lineTo(55, 48);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Collar & buttons
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.moveTo(-22, 48); ctx.lineTo(0, 72); ctx.lineTo(22, 48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      for (let b = 0; b < 4; b++) {
        ctx.beginPath(); ctx.arc(0, 92 + b * 28, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      drawTag(ctx, 575, 165, `Base: ₹${pa}`, '#38bdf8', '#7dd3fc');
      drawTag(ctx, 575, 220, `1. Raise +${pb}% ↑`, '#f59e0b', '#fde68a');
      drawTag(ctx, 575, 275, '2. Discount -10% ↓', '#22c55e', '#86efac');

    } else if (scene === 'DRUM') {
      // Cylindrical Water Drum (r = 7 m, h = 10 m)
      const rx = 100, ry = 28, topY = 125, botY = 345;
      const waterY = 175 + Math.sin(t * 2.2) * 4;

      // Water volume inside cylinder
      ctx.fillStyle = 'rgba(14, 165, 233, 0.65)';
      ctx.beginPath();
      ctx.moveTo(cx - rx, waterY);
      ctx.lineTo(cx - rx, botY);
      ctx.ellipse(cx, botY, rx, ry, 0, Math.PI, 0, true);
      ctx.lineTo(cx + rx, waterY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.beginPath(); ctx.ellipse(cx, waterY, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

      // Cylinder outline
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - rx, topY); ctx.lineTo(cx - rx, botY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + rx, topY); ctx.lineTo(cx + rx, botY); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, botY, rx, ry, 0, 0, Math.PI); ctx.stroke();

      // Radius & height markers
      ctx.strokeStyle = '#f5c042'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx + rx, topY); ctx.stroke();
      ctx.setLineDash([]);
      drawArrow(ctx, cx + rx + 26, topY, cx + rx + 26, botY, '#f5c042');
      ctx.fillStyle = '#fde047'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`r = ${pa} m`, cx + rx / 2, topY - 10);
      ctx.fillText(`h = ${pb} m`, cx + rx + 64, (topY + botY) / 2 + 5);

    } else if (scene === 'RHOMBUS') {
      // Rhombus Tile (d1 = 16 cm, d2 = 12 cm)
      const hw = 148, hh = 111, cy = 245;
      ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh); ctx.lineTo(cx + hw, cy);
      ctx.lineTo(cx, cy + hh); ctx.lineTo(cx - hw, cy);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Diagonals
      ctx.strokeStyle = '#f5c042'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - hw, cy); ctx.lineTo(cx + hw, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - hh); ctx.lineTo(cx, cy + hh); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeRect(cx, cy - 12, 12, 12);

      drawTag(ctx, cx, 78, `Rhombus Tile: d₁ = ${pa} cm  |  d₂ = ${pb} cm`, '#c084fc', '#e9d5ff');
      drawTag(ctx, cx, 415, 'Area = ½ × d₁ × d₂', '#f5c042', '#fde047');

    } else if (scene === 'BRIDGE') {
      // 150 m Train crossing a 300 m Steel Truss Bridge
      const deckY = 285, bx1 = 290, bx2 = 570; // Bridge = 280 px
      // River below bridge
      ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
      ctx.fillRect(bx1 - 20, 345, (bx2 - bx1) + 40, 55);
      // Stone piers
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx1 - 12, deckY, 22, 115);
      ctx.fillRect(bx2 - 10, deckY, 22, 115);
      // Track across whole scene
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(150, deckY); ctx.lineTo(690, deckY); ctx.stroke();

      // Red Steel Warren Truss Bridge
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx1, deckY); ctx.lineTo(bx1 + 28, deckY - 52);
      ctx.lineTo(bx2 - 28, deckY - 52); ctx.lineTo(bx2, deckY);
      for (let x = bx1; x < bx2; x += 56) {
        ctx.moveTo(x, deckY); ctx.lineTo(x + 28, deckY - 52); ctx.lineTo(x + 56, deckY);
      }
      ctx.stroke();

      // 150 m Train crossing completely across the 300 m bridge
      const u = (t * 0.2) % 1;
      const trainLen = 130;
      const headX = 165 + u * 520;
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.roundRect(headX - trainLen, deckY - 34, trainLen, 28, 6); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.font = '700 11px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`TRAIN ${pa}m`, headX - trainLen / 2, deckY - 16);

      drawArrow(ctx, bx1, deckY + 26, bx2, deckY + 26, '#f5c042');
      ctx.fillStyle = '#fde047'; ctx.font = '600 14px Segoe UI';
      ctx.fillText(`Bridge = ${pb} m`, (bx1 + bx2) / 2, deckY + 46);
      drawTag(ctx, cx, 85, `Total Crossing Distance = ${pa} m + ${pb} m`, '#38bdf8', '#7dd3fc');

    } else if (scene === 'TRIPARK') {
      // Triangular Park (13 m, 14 m, 15 m — Heron's Formula)
      const pA = { x: 265, y: 350 }, pB = { x: 585, y: 350 }, pC = { x: 410, y: 135 };
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.lineTo(pC.x, pC.y); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Park trees inside
      [{ x: 385, y: 275 }, { x: 445, y: 295 }, { x: 412, y: 225 }].forEach(tr => {
        ctx.fillStyle = '#78350f'; ctx.fillRect(tr.x - 2, tr.y + 8, 4, 10);
        ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(tr.x, tr.y, 11, 0, Math.PI * 2); ctx.fill();
      });

      ctx.fillStyle = '#fde047'; ctx.font = '600 15px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('13 m', (pA.x + pC.x) / 2 - 28, (pA.y + pC.y) / 2);
      ctx.fillText('15 m', (pB.x + pC.x) / 2 + 30, (pB.y + pC.y) / 2);
      ctx.fillText('14 m', (pA.x + pB.x) / 2, pA.y + 26);
      drawTag(ctx, cx + 5, 76, "Triangular Park  ·  Heron's Formula", '#22c55e', '#86efac');

    } else if (scene === 'ROCKET') {
      // Rocket Flight & Trajectory
      ctx.fillStyle = 'rgba(241, 245, 249, 0.35)';
      for (let i = 0; i < 36; i++) {
        ctx.fillRect((i * 97) % w, ((i * 53 + t * 18) % (h - 60)), 2, 2);
      }
      ctx.fillStyle = '#141b2d'; ctx.fillRect(0, h - 56, w, 56);
      ctx.fillStyle = '#334155'; ctx.fillRect(166, h - 68, 64, 12);

      ctx.strokeStyle = 'rgba(245, 192, 66, 0.35)';
      ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const px = 198 + u * (w - 260);
        const py = h - 72 - 4 * u * (1 - u) * (h - 175);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.setLineDash([]);

      const u = (t * 0.25) % 1;
      const rx = 198 + u * (w - 260);
      const ry = h - 72 - 4 * u * (1 - u) * (h - 175);
      const dydu = -4 * (1 - 2 * u) * (h - 175);
      const dxdu = w - 260;
      const angle = Math.atan2(dydu, dxdu) + Math.PI / 2;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(angle);
      const fl = 16 + Math.sin(t * 28) * 6;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-7, 22); ctx.lineTo(7, 22); ctx.lineTo(0, 22 + fl); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.moveTo(-4, 22); ctx.lineTo(4, 22); ctx.lineTo(0, 22 + fl * 0.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(-20, 24); ctx.lineTo(-10, 20); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(20, 24); ctx.lineTo(10, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath(); ctx.roundRect(-12, -14, 24, 36, 4); ctx.fill();
      ctx.fillStyle = '#f5c042';
      ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(12, -14); ctx.lineTo(0, -34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const rBadge = txt.includes('cubes') ? 'Taxicab Rocket: 1³ + 12³ = ?' : (txt.includes('velocity') ? `v(t) = dh/dt  at  t = ${pa} s` : `Height P(t)  at  t = ${pa} s`);
      drawTag(ctx, cx + 25, 65, rBadge, '#f5c042', '#fde047');

    } else if (scene === 'RATIOTRI') {
      // 3:4:5 Right Triangle (Perimeter = 120 m)
      const x0 = 280, y0 = 350, w4 = 240, h3 = 180;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x0 + w4, y0); ctx.lineTo(x0, y0 - h3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 2;
      ctx.strokeRect(x0, y0 - 16, 16, 16);

      ctx.fillStyle = '#fde047'; ctx.font = '600 15px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('3x', x0 - 24, y0 - h3 / 2);
      ctx.fillText('4x', x0 + w4 / 2, y0 + 26);
      ctx.fillText('5x', x0 + w4 / 2 + 24, y0 - h3 / 2 - 10);
      drawTag(ctx, cx, 78, 'Sides Ratio 3 : 4 : 5  |  Perimeter = 120 m', '#38bdf8', '#7dd3fc');

    } else if (scene === 'TOWER') {
      // Tower Height & 45 deg Angle of Elevation from 30 m away
      const gy = 375, ox = 245, tx = 525, topY = 115;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(160, gy); ctx.lineTo(650, gy); ctx.stroke();

      // Steel Lattice Tower
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx - 24, gy); ctx.lineTo(tx - 6, topY);
      ctx.moveTo(tx + 24, gy); ctx.lineTo(tx + 6, topY);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      for (let y = gy; y > topY + 20; y -= 36) {
        ctx.beginPath(); ctx.moveTo(tx - 18, y); ctx.lineTo(tx + 16, y - 32);
        ctx.moveTo(tx + 18, y); ctx.lineTo(tx - 16, y - 32); ctx.stroke();
      }
      // Blinking beacon
      ctx.fillStyle = Math.sin(t * 6) > 0 ? '#ef4444' : '#7f1d1d';
      ctx.beginPath(); ctx.arc(tx, topY - 6, 6, 0, Math.PI * 2); ctx.fill();

      // Elevation Sightline & 45° arc
      ctx.strokeStyle = '#f5c042'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, gy); ctx.lineTo(tx, topY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(ox, gy, 48, -Math.PI / 4, 0); ctx.stroke();

      drawArrow(ctx, ox, gy + 22, tx, gy + 22, '#38bdf8');
      drawArrow(ctx, tx + 38, gy, tx + 38, topY, '#f5c042');
      ctx.fillStyle = '#86efac'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'left';
      ctx.fillText(`${pb}°`, ox + 54, gy - 14);
      ctx.fillStyle = '#7dd3fc'; ctx.textAlign = 'center';
      ctx.fillText(`${pa} m`, (ox + tx) / 2, gy + 42);
      ctx.fillStyle = '#fde047';
      ctx.fillText('h = ?', tx + 68, (gy + topY) / 2);

    } else if (scene === 'SECTOR') {
      // Clock Sector: 14 cm minute hand sweeps 15 minutes (90 deg)
      const r = 140, cy = 245;
      const sweep = ((Math.sin(t * 1.8 - Math.PI / 2) + 1) / 2) * (Math.PI / 2); // 0 to 90 deg
      const startA = -Math.PI / 2;

      ctx.fillStyle = '#141b2d'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Full 15-min target sector outline + animated swept area
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r - 4, startA, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(245, 192, 66, 0.35)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r - 4, startA, startA + sweep); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#cbd5e1'; ctx.font = '600 15px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) {
        const ang = (i * Math.PI) / 6 - Math.PI / 2;
        ctx.fillText(String(i), cx + Math.cos(ang) * (r - 22), cy + Math.sin(ang) * (r - 22));
      }
      ctx.textBaseline = 'alphabetic';

      // Sweeping 14 cm minute hand
      const curA = startA + sweep;
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(curA) * (r - 6), cy + Math.sin(curA) * (r - 6)); ctx.stroke();
      drawTag(ctx, cx, 425, `r = ${pa} cm  |  Sweeps ${pb} mins (90° Quadrant)`, '#f5c042', '#fde047');

    } else if (scene === 'HANDSHAKE') {
      // 10 People in a Circle (Combinatorics 10C2 = 45 Handshakes)
      const n = 10, rad = 142, cy = 248;
      const nodes = [];
      for (let i = 0; i < n; i++) {
        const a = (i * Math.PI * 2) / n - Math.PI / 2;
        nodes.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
      }
      // Animated chords lighting up up to 45 pairs
      const pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
      const lit = Math.floor((t * 8) % (pairs.length + 8));
      for (let k = 0; k < Math.min(lit, pairs.length); k++) {
        const [i, j] = pairs[k];
        ctx.strokeStyle = k === lit - 1 ? '#f5c042' : 'rgba(56, 189, 248, 0.26)';
        ctx.lineWidth = k === lit - 1 ? 2.5 : 1.2;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
      }
      // 10 Person Nodes
      nodes.forEach((pt, idx) => {
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.font = '600 12px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(`P${idx + 1}`, pt.x, pt.y + 4);
      });
      drawTag(ctx, cx, 62, '10 People  ·  Every Pair Shakes Hands Once (¹⁰C₂)', '#f5c042', '#fde047');

    } else if (scene === 'SPORTS') {
      // 3-Set Survey Venn Diagram: 100 Students (Cricket 50, Football 40, Hockey 30)
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(185, 65, 480, 365, 14); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px Segoe UI'; ctx.textAlign = 'left';
      ctx.fillText('Total = 100 Students', 202, 90);

      const cC = { x: 370, y: 205 }, cF = { x: 480, y: 205 }, cH = { x: 425, y: 295 }, vr = 88;
      const drawVenn = (c, fill, stroke) => {
        ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(c.x, c.y, vr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      };
      drawVenn(cC, 'rgba(34, 197, 94, 0.18)', '#22c55e');
      drawVenn(cF, 'rgba(56, 189, 248, 0.18)', '#38bdf8');
      drawVenn(cH, 'rgba(245, 192, 66, 0.18)', '#f5c042');

      ctx.font = '700 13px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillStyle = '#86efac'; ctx.fillText('Cricket (50)', cC.x - 28, cC.y - 22);
      ctx.fillStyle = '#7dd3fc'; ctx.fillText('Football (40)', cF.x + 28, cF.y - 22);
      ctx.fillStyle = '#fde047'; ctx.fillText('Hockey (30)', cH.x, cH.y + 44);

      ctx.fillStyle = '#f8fafc'; ctx.font = '600 13px Segoe UI';
      ctx.fillText('5', 425, 238); // All 3
      ctx.fillText('15', 425, 182); // C & F
      ctx.fillText('12', 382, 262); // C & H
      ctx.fillText('10', 468, 262); // F & H
      drawTag(ctx, 575, 395, 'Play None = ?', '#f43f5e', '#fda4af');

    } else if (scene === 'OPTFENCE') {
      // Fencing Optimization: 40 m of fence morphing rectangle -> 10x10 max square
      const L = 10 + Math.sin(t * 1.6) * 5.5;
      const W = 20 - L;
      const scale = 18;
      const rw = L * scale, rh = W * scale;
      const rx = cx - rw / 2, ry = 245 - rh / 2;
      const isSquare = Math.abs(L - 10) < 0.8;

      ctx.fillStyle = isSquare ? 'rgba(34, 197, 94, 0.25)' : 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = isSquare ? '#22c55e' : '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 6); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fde047'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`L = ${L.toFixed(1)} m`, cx, ry - 14);
      ctx.fillText(`W = ${W.toFixed(1)} m`, rx + rw + 48, 250);
      drawTag(ctx, cx, 72, `Constant Fence Perimeter = ${pa} m`, '#f5c042', '#fde047');
      if (isSquare) drawTag(ctx, cx, 420, 'MAX AREA AT SQUARE (10 m × 10 m)', '#22c55e', '#86efac');

    } else if (scene === 'ICECUBE') {
      // Melting 3D Ice Cube (edge 4 cm decreasing at 0.5 cm/s)
      const shrink = ((t * 0.35) % 1);
      const s = 118 - shrink * 36;
      const puddleR = 55 + shrink * 48;

      // Rippling meltwater puddle below
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx + 10, 365, puddleR, puddleR * 0.28, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Falling water drops
      for (let d = 0; d < 3; d++) {
        const dy = 295 + ((t * 95 + d * 24) % 68);
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.arc(cx - 25 + d * 32, dy, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      // Translucent 3D Ice Cube
      const pts = drawIsoBox(
        ctx, cx + 10, 350, s, s, s,
        'rgba(186, 230, 253, 0.78)',
        'rgba(125, 211, 252, 0.65)',
        'rgba(56, 189, 248, 0.58)',
        '#e0f2fe'
      );
      drawArrow(ctx, pts.tL.x - 24, pts.tL.y - 12, pts.tL.x - 4, pts.tL.y - 2, '#f43f5e', false);
      drawArrow(ctx, pts.tR.x + 24, pts.tR.y - 12, pts.tR.x + 4, pts.tR.y - 2, '#f43f5e', false);
      drawTag(ctx, cx + 10, 74, `Melting Ice Cube: Edge = ${pb} cm  |  dx/dt = -0.5 cm/s`, '#7dd3fc', '#e0f2fe');

    } else if (scene === 'COINS') {
      // Metallic Rupee Coins & Currency Notes / Savings
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(195, 310, 460, 76, 10); ctx.fill();
      // Crisp Green Banknote
      const ny = 175 + Math.sin(t * 2.2) * 3;
      ctx.fillStyle = '#14532d'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(235, ny, 155, 78, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac'; ctx.font = '700 22px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`₹ ${pa}`, 312, ny + 47);

      // Gleaming Gold & Silver Coins
      const coins = [
        { x: 465, y: 235, r: 30, col: '#f59e0b', rim: '#fde047', lbl: '₹5' },
        { x: 535, y: 242, r: 26, col: '#eab308', rim: '#fef08a', lbl: '₹2' },
        { x: 595, y: 248, r: 23, col: '#94a3b8', rim: '#e2e8f0', lbl: '₹1' }
      ];
      coins.forEach((cn, idx) => {
        const cy = cn.y + Math.sin(t * 3 + idx) * 3;
        ctx.fillStyle = cn.col; ctx.strokeStyle = cn.rim; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cn.x, cy, cn.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = '700 14px Segoe UI';
        ctx.fillText(cn.lbl, cn.x, cy + 5);
      });
      drawTag(ctx, cx + 5, 348, `Value A = ${pa}   |   Value B = ${pb}`, '#f5c042', '#fde047');

    } else if (scene === 'BALLOONS') {
      // Floating Party Balloons & Sweets
      const cols = ['#ef4444', '#38bdf8', '#f5c042', '#a855f7', '#22c55e', '#f472b6'];
      const totalB = Math.max(3, Math.min(8, pa || 6));
      for (let i = 0; i < totalB; i++) {
        const bx = 235 + i * (380 / Math.max(1, totalB - 1));
        const by = 185 + (i % 2) * 32 + Math.sin(t * 2.4 + i * 0.9) * 8;
        // String
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(bx, by + 30); ctx.quadraticCurveTo(bx + Math.sin(t * 3 + i) * 8, by + 65, bx, by + 95); ctx.stroke();
        // Balloon body
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.ellipse(bx, by, 22, 28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.beginPath(); ctx.ellipse(bx - 7, by - 9, 4, 8, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      drawTag(ctx, cx, 365, `Count A = ${pa}   |   Change B = ${pb}`, '#f472b6', '#fbcfe8');

    } else if (scene === 'BOOKS') {
      // Wooden Bookshelf, Colorful Books & Open Notebook
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.roundRect(200, 235, 440, 16, 4); ctx.fill();
      const bCols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899'];
      for (let i = 0; i < 7; i++) {
        const bh = 68 + (i % 3) * 12;
        const bx = 225 + i * 36;
        ctx.fillStyle = bCols[i % bCols.length];
        ctx.beginPath(); ctx.roundRect(bx, 235 - bh, 28, bh, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(bx + 4, 235 - bh + 10, 20, 4);
      }
      // Open book on right
      const ox = 545, oy = 195 + Math.sin(t * 2) * 2;
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ox - 55, oy - 35, 54, 68, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(ox + 1, oy - 35, 54, 68, 4); ctx.fill(); ctx.stroke();
      for (let l = 0; l < 4; l++) {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(ox - 45, oy - 22 + l * 12, 34, 3);
        ctx.fillRect(ox + 11, oy - 22 + l * 12, 34, 3);
      }
      drawTag(ctx, cx, 335, `A = ${pa}   |   B = ${pb}`, '#38bdf8', '#7dd3fc');

    } else if (scene === 'BIRDS') {
      // Birds Perched on Wire + Flying Away
      const wy = 245;
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(160, wy - 10); ctx.quadraticCurveTo(cx, wy + 18, 680, wy - 10); ctx.stroke();
      // Perched birds
      for (let i = 0; i < 5; i++) {
        const bx = 220 + i * 56;
        const by = wy + 2 - Math.abs(i - 2) * 2;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(bx, by - 10, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5c042';
        ctx.beginPath(); ctx.moveTo(bx + 9, by - 14); ctx.lineTo(bx + 16, by - 11); ctx.lineTo(bx + 9, by - 8); ctx.closePath(); ctx.fill();
      }
      // Flying birds
      for (let f = 0; f < 2; f++) {
        const u = ((t * 0.4 + f * 0.35) % 1);
        const fx = 460 + u * 180, fy = 210 - u * 110;
        const wing = Math.sin(t * 14 + f) * 10;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(fx - 12, fy - wing); ctx.quadraticCurveTo(fx - 4, fy - 6, fx, fy);
        ctx.quadraticCurveTo(fx + 4, fy - 6, fx + 12, fy - wing); ctx.stroke();
      }
      drawTag(ctx, cx, 355, `Total = ${pa}   |   Change = ${pb}`, '#38bdf8', '#7dd3fc');

    } else if (scene === 'PLANT') {
      // Growing Potted Plant & Vertical Ruler / Trees
      const py = 355, px = cx - 20;
      // Terracotta Pot
      ctx.fillStyle = '#c2410c';
      ctx.beginPath(); ctx.moveTo(px - 36, py - 56); ctx.lineTo(px + 36, py - 56);
      ctx.lineTo(px + 26, py); ctx.lineTo(px - 26, py); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ea580c'; ctx.fillRect(px - 42, py - 66, 84, 12);

      // Growing Green Stem & Leaves
      const growH = 115 + Math.sin(t * 1.8) * 18;
      ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(px, py - 66); ctx.lineTo(px, py - 66 - growH); ctx.stroke();
      [0.35, 0.65, 0.92].forEach((r, idx) => {
        const ly = py - 66 - growH * r;
        const dir = idx % 2 === 0 ? 1 : -1;
        ctx.fillStyle = '#4ade80';
        ctx.beginPath(); ctx.ellipse(px + dir * 18, ly, 16, 8, dir * -0.35, 0, Math.PI * 2); ctx.fill();
      });

      // Vertical cm Ruler
      const rx = px + 85;
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(rx, 115, 36, 240, 4); ctx.fill(); ctx.stroke();
      for (let m = 0; m <= 8; m++) {
        const my = 345 - m * 27;
        ctx.strokeStyle = '#f5c042'; ctx.beginPath(); ctx.moveTo(rx, my); ctx.lineTo(rx + 12, my); ctx.stroke();
      }
      drawTag(ctx, cx, 405, `Measurement A = ${pa}   |   B = ${pb}`, '#22c55e', '#86efac');

    } else if (scene === 'ELEVATOR') {
      // Building Elevator Shaft / Numbered Steps
      const sx = cx - 45, sy = 80, sw = 90, sh = 310;
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 8); ctx.fill(); ctx.stroke();
      // Floor ticks
      ctx.fillStyle = '#94a3b8'; ctx.font = '600 12px Segoe UI'; ctx.textAlign = 'right';
      for (let f = 0; f <= 5; f++) {
        const fy = sy + sh - 25 - f * 52;
        ctx.strokeStyle = 'rgba(148,163,184,0.25)'; ctx.beginPath(); ctx.moveTo(sx, fy); ctx.lineTo(sx + sw, fy); ctx.stroke();
        ctx.fillText(`Lvl ${f * 2 - 2}`, sx - 12, fy + 4);
      }
      // Moving Elevator Cab
      const cabY = sy + 40 + ((Math.sin(t * 1.5) + 1) / 2) * (sh - 120);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(sx + 12, cabY, sw - 24, 54, 6); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(sx + 20, cabY + 10, sw - 40, 22);
      drawTag(ctx, cx + 145, 235, `Start: ${pa}  |  Move: ${pb}`, '#38bdf8', '#7dd3fc');

    } else if (scene === 'CIRCLE') {
      const qLow = (solo.q_text || '').toLowerCase();
      if (qLow.includes('bicycle') || qLow.includes('cyclist') || qLow.includes('wheel')) {
        // Animated Bicycle with Rotating Spoked Wheels
        const wy = 265, w1x = cx - 95, w2x = cx + 95, wr = 54;
        [w1x, w2x].forEach(wx => {
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
          for (let s = 0; s < 6; s++) {
            const a = t * 3.2 + (s * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(wx - Math.cos(a) * wr, wy - Math.sin(a) * wr);
            ctx.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr);
            ctx.stroke();
          }
          ctx.fillStyle = '#f5c042'; ctx.beginPath(); ctx.arc(wx, wy, 7, 0, Math.PI * 2); ctx.fill();
        });
        // Bicycle Diamond Frame, Seat & Handlebars
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(w1x, wy); ctx.lineTo(cx - 25, wy - 68); ctx.lineTo(cx + 62, wy - 68);
        ctx.lineTo(cx - 8, wy); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w2x, wy); ctx.lineTo(cx + 55, wy - 92); ctx.lineTo(cx + 76, wy - 92); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(cx - 42, wy - 78, 34, 9, 4); ctx.fill();
        drawTag(ctx, cx, 405, `Bicycles / Wheels: A = ${pa}   |   B = ${pb}`, '#22c55e', '#86efac');
      } else if (qLow.includes('hexagon') || qLow.includes('polygon')) {
        // Regular 6-Sided Hexagon Geometry
        const hr = 118, hy = 238;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          const px = cx + Math.cos(a) * hr, py = hy + Math.sin(a) * hr;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f5c042'; ctx.font = '700 15px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText('Regular Hexagon (n = 6)', cx, hy + 5);
        drawTag(ctx, cx, 412, `Sides n = ${pa}   |   Interior Angle ?`, '#38bdf8', '#7dd3fc');
      } else {
        // Circular Park / Sphere / Chord Geometry
        const r = 128, cy = 240;
        ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const ang = t * 0.9;
        ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
        drawTag(ctx, cx, 415, `Radius r = ${pa}   |   Value B = ${pb}`, '#22c55e', '#86efac');
      }

    } else if (scene === 'CONE') {
      // 3D Cone & Hemisphere Mensuration
      const baseY = 330, topY = 120, rx = 95, ry = 26;
      ctx.fillStyle = 'rgba(245, 192, 66, 0.18)';
      ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - rx, baseY); ctx.lineTo(cx, topY); ctx.lineTo(cx + rx, baseY); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, baseY, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Dashed height h and radius r
      ctx.strokeStyle = '#38bdf8'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, baseY); ctx.lineTo(cx + rx, baseY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#7dd3fc'; ctx.font = '600 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText(`r = ${pa}`, cx + rx / 2, baseY + 20);
      ctx.fillText(`h = ${pb}`, cx - 28, (topY + baseY) / 2);
      drawTag(ctx, cx, 72, '3D Cone / Sphere Mensuration', '#f5c042', '#fde047');

    } else if (scene === 'DICE') {
      const qLow = (solo.q_text || '').toLowerCase();
      if (qLow.includes('marble')) {
        // Colorful Glass Marbles Grouped for Sharing
        const mCols = ['#38bdf8', '#f5c042', '#22c55e', '#f472b6', '#a855f7', '#fb923c'];
        for (let i = 0; i < 12; i++) {
          const colIdx = i % 4, rowIdx = Math.floor(i / 4);
          const mx = cx - 135 + colIdx * 90;
          const my = 175 + rowIdx * 54 + Math.sin(t * 2.5 + i) * 3;
          ctx.fillStyle = mCols[i % mCols.length];
          ctx.beginPath(); ctx.arc(mx, my, 18, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.arc(mx - 6, my - 6, 5, 0, Math.PI * 2); ctx.fill();
        }
        drawTag(ctx, cx, 368, `Total Marbles = ${pa}   |   Groups = ${pb}`, '#38bdf8', '#7dd3fc');
      } else if (qLow.includes('pin')) {
        // 4-Digit Security PIN Lock Pad
        const digits = ['1', '4', '7', '9'];
        digits.forEach((d, idx) => {
          const bx = cx - 145 + idx * 76, by = 200;
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(bx, by, 60, 74, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f5c042'; ctx.font = '700 28px Segoe UI'; ctx.textAlign = 'center';
          ctx.fillText(idx === Math.floor(t * 2) % 4 ? '*' : d, bx + 30, by + 47);
        });
        drawTag(ctx, cx, 355, `Digits Pool = ${pa}   |   Slots = ${pb}`, '#38bdf8', '#7dd3fc');
      } else {
        // 3D Probability Dice / Combinatorics
        const drawDie = (dx, dy, pips, col) => {
          const wy = dy + Math.sin(t * 2.6 + dx) * 4;
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = col; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(dx - 44, wy - 44, 88, 88, 14); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a';
          pips.forEach(([px, py]) => {
            ctx.beginPath(); ctx.arc(dx + px * 22, wy + py * 22, 6, 0, Math.PI * 2); ctx.fill();
          });
        };
        drawDie(cx - 75, 235, [[-1, -1], [0, 0], [1, 1]], '#38bdf8');
        drawDie(cx + 75, 235, [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], '#f5c042');
        drawTag(ctx, cx, 365, `Outcomes / Set: A = ${pa}   |   B = ${pb}`, '#a855f7', '#e9d5ff');
      }

    } else if (scene === 'GRAPH') {
      const qLow = (solo.q_text || '').toLowerCase();
      if (qLow.includes('chord')) {
        // Circle Chord & Perpendicular Distance from Center
        const r = 120, cy = 235;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const dOff = 64, halfC = Math.sqrt(r * r - dOff * dOff);
        // Chord AB
        ctx.strokeStyle = '#f5c042'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - halfC, cy + dOff); ctx.lineTo(cx + halfC, cy + dOff); ctx.stroke();
        // Perpendicular d and Radius r
        ctx.strokeStyle = '#94a3b8'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + dOff); ctx.stroke();
        ctx.strokeStyle = '#22c55e';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + halfC, cy + dOff); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fde047'; ctx.font = '600 13px Segoe UI'; ctx.textAlign = 'center';
        ctx.fillText(`r = ${pa}`, cx + halfC / 2 + 16, cy + dOff / 2 - 4);
        ctx.fillText(`d = ${pb}`, cx - 24, cy + dOff / 2 + 4);
        drawTag(ctx, cx, 412, `Circle Chord Geometry  (r = ${pa}, d = ${pb})`, '#f5c042', '#fde047');
      } else {
        // Cartesian Coordinate Grid, Curve y = f(x) & Moving Point
        const ox = 240, oy = 350, gw = 380, gh = 240;
        drawArrow(ctx, ox - 20, oy, ox + gw, oy, '#94a3b8', false);
        drawArrow(ctx, ox, oy + 20, ox, oy - gh, '#94a3b8', false);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.beginPath(); ctx.moveTo(ox + 40, oy);
        for (let x = 40; x <= 280; x += 10) {
          const u = x / 300;
          ctx.lineTo(ox + x, oy - u * u * 190 - 18);
        }
        ctx.lineTo(ox + 280, oy); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let x = 0; x <= 320; x += 8) {
          const u = x / 300;
          const py = oy - u * u * 190 - 18;
          if (x === 0) ctx.moveTo(ox + x, py); else ctx.lineTo(ox + x, py);
        }
        ctx.stroke();
        const mu = ((Math.sin(t * 1.6) + 1) / 2) * 0.9 + 0.08;
        const px = ox + mu * 300, py = oy - mu * mu * 190 - 18;
        ctx.fillStyle = '#f5c042'; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
        drawTag(ctx, cx + 15, 75, `Coordinate / Calculus Graph  (A = ${pa}, B = ${pb})`, '#38bdf8', '#7dd3fc');
      }

    } else if (scene === 'THERMO') {
      // Glass Thermometer (Temperature Rise / Drop / Cooling)
      const tx = cx, topY = 95, botY = 345;
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(tx - 16, topY, 32, botY - topY, 16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, botY + 14, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      const mercH = 80 + ((Math.sin(t * 1.8) + 1) / 2) * 130;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(tx, botY + 14, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(tx - 7, botY - mercH, 14, mercH + 10);

      ctx.fillStyle = '#cbd5e1'; ctx.font = '600 12px Segoe UI'; ctx.textAlign = 'left';
      [-10, 0, 10, 20, 30, 40].forEach((deg, idx) => {
        const dy = botY - 20 - idx * 42;
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(tx + 18, dy); ctx.lineTo(tx + 28, dy); ctx.stroke();
        ctx.fillText(`${deg}°C`, tx + 34, dy + 4);
      });
      drawTag(ctx, cx, 425, `Temp A = ${pa}°C   |   Change B = ${pb}°C`, '#ef4444', '#fca5a5');
    }

    drawQuestionCharacters(ctx, w, h, solo.q_text, scene);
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

  function drawPerson(ctx, x, y, label, shirtColor, hairColor, wavePhase, accessory = '') {
    const bob = Math.sin(t * 3 + wavePhase) * 2.5;
    const py = y + bob;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath(); ctx.ellipse(x, y + 42, 16, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Body / Shirt
    ctx.fillStyle = shirtColor;
    ctx.beginPath(); ctx.roundRect(x - 12, py + 8, 24, 26, 6); ctx.fill();

    // Waving / pointing arm
    const armAng = Math.sin(t * 4 + wavePhase) * 0.25 - 0.5;
    ctx.strokeStyle = shirtColor; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 10, py + 12);
    ctx.lineTo(x + 10 + Math.cos(armAng) * 18, py + 12 + Math.sin(armAng) * 18);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(x, py - 4, 12, 0, Math.PI * 2); ctx.fill();

    // Hair or Cap/Helmet
    ctx.fillStyle = hairColor;
    ctx.beginPath(); ctx.arc(x, py - 7, 12, Math.PI, Math.PI * 2); ctx.fill();
    if (accessory === 'goggles') {
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
      ctx.strokeRect(x - 8, py - 8, 16, 7);
    }

    // Eyes
    ctx.fillStyle = '#0d121e';
    ctx.beginPath(); ctx.arc(x - 4, py - 4, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 4, py - 4, 1.5, 0, Math.PI * 2); ctx.fill();

    // Name badge
    ctx.font = '600 11px Segoe UI';
    const tw = Math.max(48, ctx.measureText(label).width + 14);
    ctx.fillStyle = 'rgba(13, 18, 30, 0.88)';
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x - tw / 2, y + 48, tw, 20, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5c042';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 62);
  }

  function drawQuestionCharacters(ctx, w, h, qText, scene) {
    if (!qText) return;
    const txt = qText.toLowerCase();
    const named = [
      { name: 'Aarav', shirt: '#3b82f6', hair: '#1e293b' },
      { name: 'Ali', shirt: '#22c55e', hair: '#0f172a' },
      { name: 'Ananya', shirt: '#ec4899', hair: '#1e293b' },
      { name: 'Arjun', shirt: '#f59e0b', hair: '#1e293b' },
      { name: 'Kabir', shirt: '#06b6d4', hair: '#0f172a' },
      { name: 'Maya', shirt: '#a855f7', hair: '#1e293b' },
      { name: 'Meera', shirt: '#14b8a6', hair: '#0f172a' },
      { name: 'Mom', shirt: '#e11d48', hair: '#1e293b' },
      { name: 'Neha', shirt: '#8b5cf6', hair: '#0f172a' },
      { name: 'Priya', shirt: '#f43f5e', hair: '#1e293b' },
      { name: 'Ram', shirt: '#3b82f6', hair: '#0f172a' },
      { name: 'Riya', shirt: '#ec4899', hair: '#1e293b' },
      { name: 'Rohan', shirt: '#2563eb', hair: '#0f172a' },
      { name: 'Sam', shirt: '#10b981', hair: '#334155' },
      { name: 'Sara', shirt: '#f97316', hair: '#1e293b' },
      { name: 'Shyam', shirt: '#eab308', hair: '#0f172a' },
      { name: 'Virat', shirt: '#1d4ed8', hair: '#0f172a' },
    ];

    const found = named.filter(c => new RegExp(`\\b${c.name.toLowerCase()}\\b`).test(txt));
    if (found.length > 0) {
      found.slice(0, 2).forEach((c, idx) => {
        drawPerson(ctx, 56 + idx * 64, h - 84, c.name, c.shirt, c.hair, idx * 1.5);
      });
      return;
    }

    // Scene & Role-specific characters across Classes 1-12
    if (scene === 'SUBMARINE' || txt.includes('diver')) {
      drawPerson(ctx, 64, h - 84, txt.includes('diver') ? 'Diver' : 'Captain', '#0284c7', '#facc15', 0, 'goggles');
    } else if (txt.includes('shopkeeper') || txt.includes('vendor') || txt.includes('trader')) {
      drawPerson(ctx, 64, h - 84, 'Shopkeeper', '#d97706', '#1e293b', 0);
    } else if (txt.includes('bakery') || txt.includes('baker')) {
      drawPerson(ctx, 64, h - 84, 'Baker', '#f472b6', '#f8fafc', 0);
    } else if (txt.includes('farmer')) {
      drawPerson(ctx, 64, h - 84, 'Farmer', '#16a34a', '#78350f', 0);
    } else if (txt.includes('tailor')) {
      drawPerson(ctx, 64, h - 84, 'Tailor', '#8b5cf6', '#1e293b', 0);
    } else if (txt.includes('milkman')) {
      drawPerson(ctx, 64, h - 84, 'Milkman', '#0ea5e9', '#1e293b', 0);
    } else if (txt.includes('batsman')) {
      drawPerson(ctx, 64, h - 84, 'Batsman', '#1d4ed8', '#facc15', 0);
    } else if (txt.includes('flyer') || scene === 'KITE') {
      drawPerson(ctx, 64, h - 84, 'Flyer', '#06b6d4', '#1e293b', 0);
    } else if (txt.includes('cyclist')) {
      drawPerson(ctx, 64, h - 84, 'Cyclist', '#f97316', '#ef4444', 0);
    } else if (txt.includes('worker') || txt.includes('employee')) {
      drawPerson(ctx, 56, h - 84, 'Team', '#f59e0b', '#1e293b', 0);
      drawPerson(ctx, 118, h - 84, 'Crew', '#3b82f6', '#0f172a', 1.4);
    } else if (txt.includes('children') || txt.includes('kids')) {
      drawPerson(ctx, 56, h - 84, 'Kid 1', '#22c55e', '#1e293b', 0);
      drawPerson(ctx, 118, h - 84, 'Kid 2', '#f59e0b', '#0f172a', 1.2);
    } else if (txt.includes('students')) {
      drawPerson(ctx, 64, h - 84, 'Students', '#6366f1', '#1e293b', 0);
    } else if (txt.includes('people') || scene === 'HANDSHAKE') {
      drawPerson(ctx, 56, h - 84, 'Person A', '#38bdf8', '#1e293b', 0);
      drawPerson(ctx, 120, h - 84, 'Person B', '#f5c042', '#0f172a', 1.5);
    } else if (txt.includes('observer') || scene === 'TOWER') {
      drawPerson(ctx, 64, h - 84, 'Observer', '#38bdf8', '#1e293b', 0);
    } else if (txt.includes('player')) {
      drawPerson(ctx, 64, h - 84, 'Player', '#22c55e', '#0f172a', 0);
    } else if (/\ba\b.*\bb\b/.test(txt) && (txt.includes('tap a') || txt.includes('among a') || txt.includes('a hits'))) {
      drawPerson(ctx, 56, h - 84, 'A', '#38bdf8', '#1e293b', 0);
      drawPerson(ctx, 118, h - 84, 'B', '#f5c042', '#0f172a', 1.5);
    } else {
      drawPerson(ctx, 64, h - 84, 'You', '#38bdf8', '#1e293b', 0);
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
