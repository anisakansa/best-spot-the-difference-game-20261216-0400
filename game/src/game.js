// Game state and input for Pasar Malam Lentera Danau: pick a level's
// differences from its seed, run the timer, score finds with a combo, spend
// hints, and draw markers, the keyboard cursor and feedback over both panels.
// Click either picture; arrow keys move a cursor and Enter marks a spot.

import { DIFF_POOL, PANEL_W, PANEL_H, levelConfig } from './diffs.js';
import { pickSpread } from './rng.js';
import { drawScene } from './scene.js';
import { soundFind, soundWrong, soundHint, soundWin, soundLose, toggleMute, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');

const els = {
  left: document.getElementById('panel-left'),
  right: document.getElementById('panel-right'),
  level: document.getElementById('hud-level'),
  score: document.getElementById('hud-score'),
  time: document.getElementById('hud-time'),
  timeBar: document.getElementById('time-bar-fill'),
  found: document.getElementById('hud-found'),
  remain: document.getElementById('hud-remain'),
  combo: document.getElementById('hud-combo'),
  message: document.getElementById('message'),
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayText: document.getElementById('overlay-text'),
  overlayBtn: document.getElementById('overlay-btn'),
  hintBtn: document.getElementById('btn-hint'),
  pauseBtn: document.getElementById('btn-pause'),
  restartBtn: document.getElementById('btn-restart'),
  muteBtn: document.getElementById('btn-mute'),
};

const state = {
  level: 1,
  score: 0,
  combo: 0,
  bestCombo: 0,
  hints: 3,
  timeLeft: 0,
  timeTotal: 0,
  diffs: [],
  foundIds: new Set(),
  phase: 'playing', // playing | paused | won | lost
  hintId: null,
  hintUntil: 0,
  wrongMark: null,
  shakePanel: null,
  shakeUntil: 0,
  cursor: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  seedBase: 20261216,
};

function levelSeed(level) {
  return state.seedBase + level * 7919;
}

function startLevel(level, keepScore) {
  const cfg = levelConfig(level);
  state.level = level;
  if (!keepScore) state.score = 0;
  state.combo = 0;
  state.hints = 3;
  state.timeTotal = cfg.seconds;
  state.timeLeft = cfg.seconds;
  state.diffs = pickSpread(DIFF_POOL, cfg.diffs, levelSeed(level));
  state.foundIds = new Set();
  state.phase = 'playing';
  state.hintId = null;
  state.wrongMark = null;
  hideOverlay();
  setMessage(`Level ${level} · ${cfg.name} — temukan ${cfg.diffs} perbedaan sebelum lentera padam!`);
  render();
}

function remaining() {
  return state.diffs.length - state.foundIds.size;
}

function setMessage(text) {
  els.message.textContent = text;
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  const cfg = levelConfig(state.level);
  els.level.textContent = `Level ${state.level} · ${cfg.name}`;
  els.score.textContent = state.score.toLocaleString('id-ID');
  els.time.textContent = formatTime(state.timeLeft);
  const frac = state.timeTotal > 0 ? Math.max(0, state.timeLeft / state.timeTotal) : 0;
  els.timeBar.style.width = `${frac * 100}%`;
  els.timeBar.className = frac < 0.22 ? 'danger' : frac < 0.45 ? 'warn' : '';
  els.found.textContent = `${state.foundIds.size} / ${state.diffs.length}`;
  els.remain.textContent = String(remaining());
  els.combo.textContent = state.combo >= 2 ? `Kombo ×${state.combo}` : '';
  els.hintBtn.textContent = `Petunjuk (${state.hints})`;
  els.hintBtn.disabled = state.hints <= 0 || state.phase !== 'playing';
  els.pauseBtn.textContent = state.phase === 'paused' ? 'Lanjut' : 'Jeda';
  els.muteBtn.textContent = isMuted() ? 'Suara: mati' : 'Suara: nyala';
}

function drawPanel(canvas, alt, panelIndex, now) {
  const ctx = canvas.getContext('2d');
  ctx.save();
  if (state.shakePanel === panelIndex && now < state.shakeUntil) {
    const t = (state.shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 18) * 6 * t, 0);
  }
  drawScene(ctx, levelConfig(state.level).theme, alt);
  // Found markers: a gold ring with a soft glow on both pictures.
  for (const d of state.diffs) {
    if (!state.foundIds.has(d.id)) continue;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,0.35)';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x + (d.r + 6) * 0.72, d.y - (d.r + 6) * 0.72, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#2a9d8f';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(d.x + (d.r + 6) * 0.72 - 4.5, d.y - (d.r + 6) * 0.72);
    ctx.lineTo(d.x + (d.r + 6) * 0.72 - 1, d.y - (d.r + 6) * 0.72 + 4);
    ctx.lineTo(d.x + (d.r + 6) * 0.72 + 5, d.y - (d.r + 6) * 0.72 - 4.5);
    ctx.stroke();
  }
  // Hint pulse around one unfound difference.
  if (state.hintId && now < state.hintUntil) {
    const d = state.diffs.find((it) => it.id === state.hintId);
    if (d && !state.foundIds.has(d.id)) {
      const pulse = 1 + Math.sin(now / 130) * 0.16;
      ctx.beginPath();
      ctx.arc(d.x, d.y, (d.r + 16) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(94,234,212,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Wrong-click flash.
  if (state.wrongMark && state.wrongMark.panel === panelIndex && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    ctx.strokeStyle = '#ff4d6d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
  }
  // Keyboard cursor.
  if (state.cursor.visible && state.cursor.panel === panelIndex && state.phase === 'playing') {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
  }
  ctx.restore();
}

function render(now = performance.now()) {
  const alt = new Set(state.diffs.map((d) => d.id));
  drawPanel(els.left, new Set(), 0, now);
  drawPanel(els.right, alt, 1, now);
  updateHud();
}

function showOverlay(title, text, btnLabel) {
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayBtn.textContent = btnLabel;
  els.overlay.hidden = false;
}

function hideOverlay() {
  els.overlay.hidden = true;
}

function winLevel() {
  state.phase = 'won';
  const bonus = Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  soundWin();
  setMessage(`Semua perbedaan ketemu! Bonus waktu +${bonus}.`);
  showOverlay(
    `Level ${state.level} selesai!`,
    `Skor ${state.score.toLocaleString('id-ID')} · kombo terbaik ×${Math.max(state.bestCombo, state.combo)} · bonus waktu +${bonus}. Pasar berikutnya lebih ramai dan perbedaannya lebih halus.`,
    `Lanjut ke level ${state.level + 1}`,
  );
  render();
}

function loseLevel() {
  state.phase = 'lost';
  soundLose();
  const missed = state.diffs.filter((d) => !state.foundIds.has(d.id));
  setMessage(`Waktu habis — masih ada ${missed.length} perbedaan yang belum ketemu.`);
  showOverlay(
    'Lentera padam…',
    `Masih ${missed.length} perbedaan tersembunyi, misalnya: ${missed[0] ? missed[0].label.toLowerCase() : ''}. Skor akhir ${state.score.toLocaleString('id-ID')}. Coba lagi, mata yang sabar menang di pasar malam.`,
    'Main lagi dari level 1',
  );
  render();
}

function markAt(panel, x, y) {
  if (state.phase !== 'playing') return;
  const hit = state.diffs.find(
    (d) => !state.foundIds.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 8,
  );
  const now = performance.now();
  if (hit) {
    state.foundIds.add(hit.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    soundFind(state.combo - 1);
    setMessage(
      remaining() > 0
        ? `Ketemu: ${hit.label}! +${gained} · sisa ${remaining()} perbedaan.`
        : `Ketemu: ${hit.label}! +${gained}`,
    );
    if (remaining() === 0) {
      winLevel();
      return;
    }
  } else {
    state.combo = 0;
    state.score = Math.max(0, state.score - 50);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMark = { panel, x, y, until: now + 550 };
    state.shakePanel = panel;
    state.shakeUntil = now + 320;
    soundWrong();
    setMessage('Bukan di situ — penalti −50 poin dan −5 detik. Terus telusuri pelan-pelan.');
    if (state.timeLeft <= 0) {
      loseLevel();
      return;
    }
  }
  render(now);
}

function useHint() {
  if (state.phase !== 'playing' || state.hints <= 0) return;
  const open = state.diffs.filter((d) => !state.foundIds.has(d.id));
  if (open.length === 0) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 30);
  // Deterministic choice: the unfound difference nearest the scene centre.
  const target = open.slice().sort(
    (a, b) => Math.hypot(a.x - 300, a.y - 225) - Math.hypot(b.x - 300, b.y - 225),
  )[0];
  state.hintId = target.id;
  state.hintUntil = performance.now() + 2200;
  soundHint();
  setMessage('Petunjuk: lingkaran putus-putus menandai satu perbedaan. −30 poin.');
  render();
}

function togglePause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    showOverlay('Jeda', 'Pasar menunggu. Tekan Lanjut atau tombol P untuk meneruskan perburuan.', 'Lanjut main');
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    hideOverlay();
  }
  render();
}

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

[els.left, els.right].forEach((canvas, panel) => {
  canvas.addEventListener('click', (event) => {
    const p = panelPoint(canvas, event);
    state.cursor = { panel, x: p.x, y: p.y, visible: false };
    markAt(panel, p.x, p.y);
  });
});

els.hintBtn.addEventListener('click', useHint);
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => startLevel(1, false));
els.muteBtn.addEventListener('click', () => {
  toggleMute();
  updateHud();
});
els.overlayBtn.addEventListener('click', () => {
  if (state.phase === 'won') startLevel(state.level + 1, true);
  else if (state.phase === 'lost') startLevel(1, false);
  else if (state.phase === 'paused') togglePause();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p') { togglePause(); return; }
  if (key === 'm') { toggleMute(); updateHud(); return; }
  if (key === 'r') { startLevel(1, false); return; }
  if (key === 'tab') {
    event.preventDefault();
    state.cursor.panel = state.cursor.panel === 0 ? 1 : 0;
    state.cursor.visible = true;
    render();
    return;
  }
  const step = event.shiftKey ? 6 : 22;
  const moves = {
    arrowleft: [-step, 0],
    arrowright: [step, 0],
    arrowup: [0, -step],
    arrowdown: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.cursor.visible = true;
    state.cursor.x = Math.min(PANEL_W - 8, Math.max(8, state.cursor.x + moves[key][0]));
    state.cursor.y = Math.min(PANEL_H - 8, Math.max(8, state.cursor.y + moves[key][1]));
    render();
    return;
  }
  if (key === 'enter' || key === ' ') {
    if (state.phase === 'won' || state.phase === 'lost' || state.phase === 'paused') {
      els.overlayBtn.click();
    } else {
      event.preventDefault();
      markAt(state.cursor.panel, state.cursor.x, state.cursor.y);
    }
  }
});

// Timer loop: rAF delta drives only the countdown and feedback animation;
// level contents stay a pure function of the seed.
let lastTick = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (!DEMO && state.phase === 'playing') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      loseLevel();
    } else {
      render(now);
    }
  } else if (!DEMO && (state.hintId || state.wrongMark)) {
    render(now);
  }
  requestAnimationFrame(loop);
}

function bootFromParams() {
  const level = Math.max(1, parseInt(params.get('level') || '1', 10) || 1);
  if (params.get('seed')) state.seedBase = parseInt(params.get('seed'), 10) || state.seedBase;
  startLevel(level, false);
  if (DEMO) {
    const found = Math.min(
      state.diffs.length - 1,
      Math.max(0, parseInt(params.get('found') || '0', 10) || 0),
    );
    for (let i = 0; i < found; i++) state.foundIds.add(state.diffs[i].id);
    state.combo = found;
    state.bestCombo = found;
    state.score = found * 125 + level * 300;
    state.timeLeft = Math.round(state.timeTotal * 0.62);
    if (params.has('hint')) {
      const open = state.diffs.filter((d) => !state.foundIds.has(d.id));
      if (open.length > 0) {
        state.hintId = open[0].id;
        state.hintUntil = performance.now() + 60000;
        state.hints = 2;
      }
    }
    setMessage(
      `Ketemu ${found} dari ${state.diffs.length} — sisa ${remaining()} perbedaan lagi. Klik gambar mana pun untuk menandai.`,
    );
    render();
  }
}

bootFromParams();
requestAnimationFrame(loop);
