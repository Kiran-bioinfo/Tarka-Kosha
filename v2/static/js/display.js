/**
 * Exhibition Display WebSocket Client & Screen Router
 */

let currentState = null;
let classTopics = {};
let selectedLevel = 'Medium';

function setLevel(lvl) {
  selectedLevel = lvl;
  ['Easy', 'Medium', 'Hard'].forEach(l => {
    const b = document.getElementById(`lvl-${l}`);
    if (b) b.className = l === lvl ? 'btn primary' : 'btn';
  });
}

// Web Audio API Sound Engine (zero-latency, no external audio files)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
window.addEventListener('pointerdown', () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
}, { once: true });

function playTone(freq, dur, vol = 0.15) {
  if (audioCtx.state === 'suspended') return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

async function init() {
  const res = await fetch('/api/topics');
  classTopics = await res.json();
  buildClassGrid();
  connectWS();
  requestAnimationFrame(animLoop);
}

function buildClassGrid() {
  const grid = document.getElementById('classGrid');
  grid.innerHTML = '';
  for (let c = 1; c <= 12; c++) {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.style.textAlign = 'left';
    btn.innerHTML = `<div style="color:var(--cyan);font-size:20px;">Class ${c}</div>
                     <div style="color:var(--text-muted);font-size:13px;margin-top:6px;">${classTopics[c] || ''}</div>`;
    btn.onclick = () => fetch(`/api/solo/start/${c}?level=${encodeURIComponent(selectedLevel)}`, { method: 'POST' });
    grid.appendChild(btn);
  }
}

function connectWS() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  const ws = new WebSocket(`${proto}://${location.host}/ws`);
  ws.onmessage = (ev) => {
    currentState = JSON.parse(ev.data);
    renderState(currentState);
  };
  ws.onclose = () => setTimeout(connectWS, 1500);
}

function setScreen(name) {
  fetch(`/api/screen/${name}`, { method: 'POST' });
  if (name === 'PHONE_HUB') loadQR();
}

function sendKey(k) {
  fetch(`/api/solo/key/${encodeURIComponent(k)}`, { method: 'POST' });
}

function launchArena(mode) {
  const cls = currentState?.solo?.cls || 7;
  fetch(`/api/arena/launch/${mode}/${cls}`, { method: 'POST' });
}

async function loadQR() {
  const res = await fetch('/api/qr');
  const data = await res.json();
  document.getElementById('arenaUrl').innerText = data.url;
  if (data.qr_base64) document.getElementById('qrImg').src = data.qr_base64;
}

function renderState(st) {
  // Header status
  const ard = document.getElementById('arduinoPill');
  const dot = document.getElementById('arduinoDot');
  if (st.arduino.connected) {
    if (dot) dot.className = 'dot ok';
    ard.innerText = `Arduino: ${st.arduino.port}`;
  } else {
    if (dot) dot.className = 'dot';
    ard.innerText = 'Arduino offline';
  }
  document.getElementById('phonePill').innerText = `Phones: ${st.arena.players.length}/8`;

  // Screen visibility
  document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
  const active = document.getElementById(`screen-${st.ui_screen}`) || document.getElementById('screen-HOME');
  active.classList.remove('hidden');

  // Leaderboard
  const lb = document.getElementById('leaderboardBox');
  lb.innerHTML = '';
  for (const [band, entries] of Object.entries(st.leaderboard || {})) {
    const top = entries[0];
    if (top) {
      lb.innerHTML += `<div style="display:flex;justify-content:space-between;background:var(--inner-bg);padding:10px 14px;border-radius:10px;">
        <span><strong style="color:var(--cyan);">${band}:</strong> ${top.name} (Cls ${top.cls})</span>
        <strong style="color:var(--green);">${top.score} pts</strong>
      </div>`;
    }
  }

  // Gameplay
  const s = st.solo;
  document.getElementById('sceneTitle').innerText = `LIVE VISUAL SCENARIO: ${s.scene}`;
  document.getElementById('sceneParams').innerText = `A = ${s.pa} | B = ${s.pb}`;
  document.getElementById('qMeta').innerText = `CLASS ${s.cls} (${(s.level || selectedLevel).toUpperCase()}) • PROBLEM ${s.q_num} • SCORE: ${s.score}`;
  document.getElementById('qText').innerText = s.q_text;
  document.getElementById('qHint').innerText = s.hint ? `HINT: ${s.hint}` : '';
  document.getElementById('ansDisplay').innerText = `ANSWER: [ ${s.user_input === '_' ? '_' : s.user_input + '_'} ]`;

  // Feedback
  const fbTitle = document.getElementById('fbTitle');
  const fbCard = document.querySelector('#screen-FEEDBACK .card');
  if (s.feedback_ok) {
    fbTitle.innerText = `Correct (+${s.feedback_delta} pts)`;
    fbTitle.style.color = 'var(--good)';
    if (fbCard) fbCard.style.borderColor = 'var(--good)';
  } else {
    fbTitle.innerText = `Wrong — Correct answer: ${s.feedback_correct}`;
    fbTitle.style.color = 'var(--bad)';
    if (fbCard) fbCard.style.borderColor = 'var(--bad)';
  }
  document.getElementById('fbWhy').innerText = `Why: ${s.feedback_why}`;

  // Result
  document.getElementById('finalScore').innerText = `FINAL SCORE: ${s.score}`;

  // Phone Hub players
  const plist = document.getElementById('playerList');
  plist.innerHTML = st.arena.players.length
    ? st.arena.players.map(p => `<div>• <strong>${p.name}</strong> (Team ${p.team}) — ${p.score} pts</div>`).join('')
    : 'Waiting for phones to scan QR...';

  document.getElementById('arenaTitle').innerText = `ARENA LIVE: ${st.arena.mode}`;
}

let lastTime = performance.now();
function animLoop(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;
  window.TKScenes.step(dt, currentState);
  requestAnimationFrame(animLoop);
}

window.addEventListener('keydown', (e) => {
  if (!currentState || currentState.ui_screen !== 'GAMEPLAY') return;
  if (e.key >= '0' && e.key <= '9') sendKey(e.key);
  else if (e.key === 'Enter') sendKey('D');
  else if (e.key === 'Backspace') sendKey('C');
  else if (e.key.toLowerCase() === 'a') sendKey('A');
});

init();
