// The lakeside night-market scene, drawn procedurally on canvas: ferris
// wheel, pagoda, lantern strings, food stalls, a crowd, boats on the lake.
// drawScene(ctx, theme, alt) paints one panel; `alt` is the set of difference
// ids active in that panel (empty for the left picture), and each mutated
// element checks its own id, so the two panels differ exactly where the
// level says they do — nowhere else.

import { mulberry32 } from './rng.js';
import { PANEL_W, PANEL_H } from './diffs.js';

export const THEMES = [
  { skyTop: '#2b1b4d', skyMid: '#5b2a6e', skyLow: '#c65d7b', hill: '#3a2358', hillFar: '#4c2f6e', lake: '#33255c', lakeHi: '#7a4a8a', ground: '#241640', glow: '#ffd98a' },
  { skyTop: '#0b1e3f', skyMid: '#173a6b', skyLow: '#2e6f8e', hill: '#12294d', hillFar: '#1b3a66', lake: '#10294d', lakeHi: '#3f7ea6', ground: '#0d1d38', glow: '#ffe9a8' },
  { skyTop: '#3d0f2e', skyMid: '#7a1e3f', skyLow: '#d95d43', hill: '#4d1730', hillFar: '#66203c', lake: '#451631', lakeHi: '#a64a52', ground: '#33101f', glow: '#ffd166' },
  { skyTop: '#274060', skyMid: '#7a5a7e', skyLow: '#f2a65a', hill: '#3c2f55', hillFar: '#54406b', lake: '#3a3260', lakeHi: '#c97e5a', ground: '#2a2145', glow: '#fff3b0' },
  { skyTop: '#12082e', skyMid: '#31135e', skyLow: '#8a2be2', hill: '#1d0f42', hillFar: '#2b1660', lake: '#1a0f42', lakeHi: '#6a3fa0', ground: '#150a30', glow: '#ffe9a8' },
];

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawSky(ctx, theme, alt) {
  const g = ctx.createLinearGradient(0, 0, 0, 330);
  g.addColorStop(0, theme.skyTop);
  g.addColorStop(0.55, theme.skyMid);
  g.addColorStop(1, theme.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, 340);

  const rand = mulberry32(20261216);
  for (let i = 0; i < 110; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 210;
    const r = 0.6 + rand() * 1.5;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    circle(ctx, x, y, r, '#ffffff');
  }
  ctx.globalAlpha = 1;

  if (!alt.has('bright-star')) {
    ctx.save();
    ctx.translate(448, 40);
    ctx.fillStyle = '#fff7cc';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? 11 : 4;
      ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Moon with a soft halo; one difference cools its colour.
  const moonFill = alt.has('moon-color') ? '#bcd8ff' : '#ffe9a8';
  const halo = ctx.createRadialGradient(512, 62, 8, 512, 62, 74);
  halo.addColorStop(0, alt.has('moon-color') ? 'rgba(160,200,255,0.5)' : 'rgba(255,220,140,0.55)');
  halo.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(430, -10, 170, 150);
  circle(ctx, 512, 62, 27, moonFill);
  circle(ctx, 503, 54, 5, 'rgba(190,160,90,0.35)');
  circle(ctx, 521, 72, 4, 'rgba(190,160,90,0.3)');
  circle(ctx, 516, 48, 3, 'rgba(190,160,90,0.3)');

  if (!alt.has('kite')) {
    ctx.save();
    ctx.translate(238, 66);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 24); ctx.lineTo(-15, 0);
    ctx.closePath();
    ctx.fillStyle = '#ff5d73';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(10, 44, -4, 62);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHills(ctx, theme) {
  ctx.fillStyle = theme.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(90, 218, 190, 262);
  ctx.quadraticCurveTo(300, 308, 410, 252);
  ctx.quadraticCurveTo(510, 206, 600, 268);
  ctx.lineTo(600, 340); ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = theme.hill;
  ctx.beginPath();
  ctx.moveTo(0, 326);
  ctx.quadraticCurveTo(140, 272, 290, 310);
  ctx.quadraticCurveTo(450, 348, 600, 300);
  ctx.lineTo(600, 345); ctx.lineTo(0, 345);
  ctx.closePath();
  ctx.fill();
}

function drawFerris(ctx, theme, alt) {
  const cx = 128, cy = 158, R = 96;
  ctx.strokeStyle = 'rgba(20,12,40,0.9)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 330); ctx.lineTo(cx, cy);
  ctx.moveTo(cx + 44, 330); ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.strokeStyle = '#f4e3ff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R - 18, 0, Math.PI * 2); ctx.stroke();
  const cabinColors = ['#ff5d73', '#ffd166', '#4ecdc4', '#a78bfa', '#ff9f68', '#6ee7a0', '#f472b6', '#60a5fa'];
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(ang) * R;
    const y = cy + Math.sin(ang) * R;
    ctx.strokeStyle = 'rgba(244,227,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
    let color = cabinColors[i];
    if (i === 0 && alt.has('ferris-cabin')) color = '#2dd4bf';
    roundRect(ctx, x - 13, y - 4, 26, 22, 6, color);
    roundRect(ctx, x - 9, y, 18, 10, 3, 'rgba(20,16,48,0.75)');
    circle(ctx, x, y - 6, 3.5, theme.glow);
  }
  // Rim bulbs; one difference flips their colour pattern on the lower arc.
  for (let i = 0; i < 28; i++) {
    const ang = (i / 28) * Math.PI * 2;
    const x = cx + Math.cos(ang) * (R - 9);
    const y = cy + Math.sin(ang) * (R - 9);
    let color = i % 2 === 0 ? '#ffd166' : '#ff8fab';
    if (alt.has('ferris-bulbs') && x > cx + 40 && y > cy + 20) {
      color = i % 2 === 0 ? '#4ecdc4' : '#a78bfa';
    }
    circle(ctx, x, y, 3, color);
  }
  circle(ctx, cx, cy, 10, '#ffd166');
  circle(ctx, cx, cy, 5, '#7a4a12');
}

function drawPagoda(ctx, theme, alt) {
  const cx = 494;
  ctx.fillStyle = '#2a1745';
  ctx.fillRect(cx - 26, 252, 52, 82);
  ctx.fillRect(cx - 20, 196, 40, 58);
  ctx.fillRect(cx - 14, 148, 28, 50);
  const roof = (y, w) => {
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.quadraticCurveTo(cx, y - 26, cx + w / 2, y);
    ctx.quadraticCurveTo(cx, y - 8, cx - w / 2, y);
    ctx.closePath();
    ctx.fillStyle = '#17102e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };
  roof(256, 92); roof(200, 76); roof(152, 60);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx, 132); ctx.lineTo(cx, 104); ctx.stroke();
  if (!alt.has('pagoda-flag')) {
    ctx.beginPath();
    ctx.moveTo(cx, 104); ctx.lineTo(cx + 22, 110); ctx.lineTo(cx, 118);
    ctx.closePath();
    ctx.fillStyle = '#ff5d73';
    ctx.fill();
  }
  const win = (x, y, lit) => roundRect(ctx, x - 6, y - 8, 12, 16, 5, lit ? theme.glow : '#241640');
  win(cx, 172, true);
  win(cx - 11, 224, true);
  win(cx + 11, 224, !alt.has('pagoda-window'));
  win(cx - 14, 288, true);
  win(cx + 14, 288, true);
  win(cx, 312, true);
}

function lantern(ctx, x, y, r, color) {
  const halo = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
  halo.addColorStop(0, 'rgba(255,205,110,0.5)');
  halo.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.55)';
  ctx.lineWidth = 1;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a12';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 4);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 4);
  ctx.strokeStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(x, y + r + 3); ctx.lineTo(x, y + r + 11); ctx.stroke();
}

function drawLanternStrings(ctx, alt) {
  const strings = [
    { x0: 196, y0: 66, x1: 470, y1: 52, sag: 52, n: 7 },
    { x0: 150, y0: 128, x1: 520, y1: 118, sag: 44, n: 8 },
  ];
  const colors = ['#ffb84d', '#ff8fab', '#ffd166', '#7ee8c7', '#ff9f68'];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(15,10,35,0.8)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag * 2, s.x1, s.y1);
    ctx.stroke();
    for (let i = 0; i < s.n; i++) {
      const t = (i + 0.5) / s.n;
      const x = (1 - t) * (1 - t) * s.x0 + 2 * (1 - t) * t * ((s.x0 + s.x1) / 2) + t * t * s.x1;
      const y = (1 - t) * (1 - t) * s.y0 + 2 * (1 - t) * t * (Math.max(s.y0, s.y1) + s.sag * 2) + t * t * s.y1;
      let color = colors[(i + si * 2) % colors.length];
      // Named spots on the upper string carry two of the differences.
      if (si === 0 && i === 2) {
        if (alt.has('lantern-pink')) color = '#ff4fd8';
        lantern(ctx, 300, 98, 13, color);
        continue;
      }
      if (si === 0 && i === 5) {
        if (!alt.has('lantern-gone')) lantern(ctx, 396, 82, 13, color);
        continue;
      }
      lantern(ctx, x, y + 14, 11, color);
    }
  });
  // Festival banner between two poles.
  ctx.strokeStyle = '#17102e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(312, 196); ctx.lineTo(312, 128);
  ctx.moveTo(392, 196); ctx.lineTo(392, 128);
  ctx.stroke();
  roundRect(ctx, 312, 130, 80, 40, 4, '#8a1e3f');
  ctx.fillStyle = alt.has('banner-dots') ? '#4ecdc4' : '#ffd166';
  for (let i = 0; i < 4; i++) circle(ctx, 326 + i * 18, 159, 5, ctx.fillStyle);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PASAR', 352, 146);
}

function drawHouseAndTree(ctx, theme, alt) {
  // Background house, left.
  ctx.fillStyle = '#241640';
  ctx.fillRect(34, 196, 58, 62);
  ctx.beginPath();
  ctx.moveTo(26, 198); ctx.lineTo(63, 172); ctx.lineTo(100, 198);
  ctx.closePath();
  ctx.fillStyle = '#17102e';
  ctx.fill();
  roundRect(ctx, 50, 206, 24, 18, 3, alt.has('house-window') ? '#1a1233' : theme.glow);
  ctx.strokeStyle = 'rgba(23,16,46,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(62, 206); ctx.lineTo(62, 224); ctx.stroke();
  roundRect(ctx, 56, 234, 14, 24, 3, '#3a2358');

  // Blossom tree, far left.
  ctx.strokeStyle = '#1d1236';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(38, 336);
  ctx.quadraticCurveTo(34, 292, 44, 262);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(42, 282); ctx.quadraticCurveTo(18, 264, 10, 244);
  ctx.moveTo(44, 272); ctx.quadraticCurveTo(66, 254, 74, 238);
  ctx.stroke();
  const blossom = alt.has('tree-blossom') ? '#7ee8c7' : '#ff9ecb';
  const rand = mulberry32(777);
  for (let i = 0; i < 46; i++) {
    const x = 8 + rand() * 72;
    const y = 222 + rand() * 56;
    ctx.globalAlpha = 0.55 + rand() * 0.45;
    circle(ctx, x, y, 4 + rand() * 6, blossom);
  }
  ctx.globalAlpha = 1;
}

function drawStall(ctx, x, opts) {
  const { awningA, awningB, sign, goods } = opts;
  ctx.fillStyle = '#2e1a47';
  ctx.fillRect(x, 322, 108, 46);
  ctx.fillStyle = '#3d2460';
  ctx.fillRect(x - 4, 314, 116, 10);
  ctx.strokeStyle = '#1d1236';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 4, 368); ctx.lineTo(x + 4, 292);
  ctx.moveTo(x + 104, 368); ctx.lineTo(x + 104, 292);
  ctx.stroke();
  // Striped awning with a scalloped edge.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.beginPath();
    ctx.moveTo(x - 8 + i * 21, 316);
    ctx.lineTo(x + 6 + i * 21, 288);
    ctx.lineTo(x + 27 + i * 21, 288);
    ctx.lineTo(x + 13 + i * 21, 316);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 2.5 + i * 21, 316, 10.5, 0, Math.PI);
    ctx.fill();
  }
  // Hanging sign.
  roundRect(ctx, x + 34, 282, 40, 30, 5, '#f7e7c3');
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 34, 282, 40, 30);
  sign(ctx, x + 54, 297);
  goods(ctx, x);
}

function drawStalls(ctx, theme, alt) {
  drawStall(ctx, 40, {
    awningA: alt.has('awning-blue') ? '#3a86ff' : '#e63946',
    awningB: '#f7e7c3',
    sign: (c, x, y) => { c.fillStyle = '#e63946'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.fillText('MIE', x, y + 5); },
    goods: (c, x) => {
      for (let i = 0; i < 4; i++) {
        roundRect(c, x + 10 + i * 24, 296, 16, 18, 4, ['#ffd166', '#ff8fab', '#7ee8c7', '#a78bfa'][i]);
        c.fillStyle = 'rgba(255,255,255,0.5)';
        c.fillRect(x + 13 + i * 24, 299, 4, 12);
      }
    },
  });
  drawStall(ctx, 202, {
    awningA: '#2a9d8f',
    awningB: '#f7e7c3',
    sign: (c, x, y) => {
      if (alt.has('stall-sign')) {
        c.fillStyle = '#e9c46a';
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const ang = (i * Math.PI) / 5 - Math.PI / 2;
          const rad = i % 2 === 0 ? 11 : 5;
          c.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
        }
        c.closePath(); c.fill();
      } else {
        c.fillStyle = '#2a9d8f';
        c.beginPath(); c.ellipse(x - 2, y, 12, 7, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(x + 9, y); c.lineTo(x + 17, y - 7); c.lineTo(x + 17, y + 7); c.closePath(); c.fill();
        circle(c, x - 7, y - 2, 2, '#f7e7c3');
      }
    },
    goods: (c, x) => {
      const fruit = ['#ff9f68', '#e63946', '#ffd166', '#6ee7a0'];
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 5 - row; i++) {
          circle(c, x + 18 + i * 18 + row * 9, 308 - row * 13, 8, fruit[(i + row) % 4]);
        }
      }
    },
  });
  drawStall(ctx, 364, {
    awningA: '#7b2d8b',
    awningB: '#ffd166',
    sign: (c, x, y) => { c.fillStyle = '#7b2d8b'; c.font = 'bold 14px Georgia, serif'; c.textAlign = 'center'; c.fillText('KOPI', x, y + 5); },
    goods: (c, x) => {
      const spots = alt.has('stall-lanterns') ? [22, 86] : [22, 54, 86];
      for (const dx of spots) lantern(c, x + dx, 320, 10, '#ffb84d');
    },
  });

  // Umbrella over a small cart between stall one and two.
  ctx.strokeStyle = '#1d1236';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(164, 368); ctx.lineTo(164, 306); ctx.stroke();
  ctx.save();
  ctx.translate(164, 302);
  if (alt.has('umbrella')) ctx.rotate(0.22);
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 42, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? (alt.has('umbrella') ? '#4ecdc4' : '#ff8fab') : '#f7e7c3';
    ctx.fill();
  }
  ctx.restore();
  roundRect(ctx, 138, 344, 52, 24, 4, '#3d2460');
  circle(ctx, 150, 372, 7, '#17102e');
  circle(ctx, 178, 372, 7, '#17102e');
}

function drawPerson(ctx, x, y, scale, coat, hatColor) {
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 9 * scale, y);
  ctx.quadraticCurveTo(x - 10 * scale, y - 34 * scale, x, y - 38 * scale);
  ctx.quadraticCurveTo(x + 10 * scale, y - 34 * scale, x + 9 * scale, y);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, y - 46 * scale, 8 * scale, '#f2c49b');
  ctx.fillStyle = hatColor;
  ctx.beginPath();
  ctx.arc(x, y - 48 * scale, 9 * scale, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 12 * scale, y - 50 * scale, 24 * scale, 3.4 * scale);
}

function drawCrowdAndProps(ctx, theme, alt) {
  drawPerson(ctx, 176, 380, 0.92, '#31572c', '#ffd166');
  drawPerson(ctx, 302, 386, 1.0, '#6d28a8', alt.has('person-hat') ? '#2dd4bf' : '#e63946');
  drawPerson(ctx, 488, 382, 0.95, '#9d4edd', '#f7e7c3');
  drawPerson(ctx, 536, 378, 0.85, '#1d6f8e', '#ff9f68');

  // Child with a balloon.
  drawPerson(ctx, 198, 386, 0.62, '#e76f51', '#2a9d8f');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(204, 356);
  ctx.quadraticCurveTo(196, 330, 198, 304);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(198, 282, 15, 19, 0, 0, Math.PI * 2);
  ctx.fillStyle = alt.has('balloon') ? '#4ecdc4' : '#ff5d73';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(192, 274, 4.5, 8, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();

  // Cat sitting on a crate.
  roundRect(ctx, 314, 360, 42, 26, 3, '#8a5a2b');
  ctx.strokeStyle = '#5e3c1a';
  ctx.lineWidth = 2;
  ctx.strokeRect(314, 360, 42, 26);
  ctx.beginPath(); ctx.moveTo(314, 373); ctx.lineTo(356, 373); ctx.stroke();
  if (!alt.has('cat')) {
    ctx.fillStyle = '#17102e';
    ctx.beginPath(); ctx.ellipse(334, 350, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 344, 340, 7.5, '#17102e');
    ctx.beginPath();
    ctx.moveTo(338, 336); ctx.lineTo(337, 327); ctx.lineTo(343, 333);
    ctx.moveTo(346, 334); ctx.lineTo(349, 326); ctx.lineTo(352, 334);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#17102e';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(322, 354);
    ctx.quadraticCurveTo(308, 348, 310, 334);
    ctx.stroke();
    circle(ctx, 342, 340, 1.4, '#ffd166');
    circle(ctx, 348, 340, 1.4, '#ffd166');
  }

  // Performer's drum.
  ctx.beginPath();
  ctx.ellipse(374, 362, 17, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = alt.has('drum') ? '#2a9d8f' : '#c1121f';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(374, 346, 15, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f7e7c3';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(358, 356); ctx.lineTo(390, 372);
  ctx.moveTo(390, 356); ctx.lineTo(358, 372);
  ctx.stroke();

  // Stacked crates at the right edge.
  const crate = (x, y, s) => {
    roundRect(ctx, x, y, s, s * 0.72, 3, '#8a5a2b');
    ctx.strokeStyle = '#5e3c1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, s, s * 0.72);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + s, y + s * 0.72);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s * 0.72);
    ctx.stroke();
  };
  crate(524, 360, 52);
  if (!alt.has('crate-stack')) crate(534, 326, 42);

  if (!alt.has('fireflies')) {
    const rand = mulberry32(4242);
    for (let i = 0; i < 14; i++) {
      const x = 404 + rand() * 64;
      const y = 240 + rand() * 52;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 9);
      halo.addColorStop(0, 'rgba(255,240,150,0.95)');
      halo.addColorStop(1, 'rgba(255,240,150,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 9, y - 9, 18, 18);
      circle(ctx, x, y, 1.8, '#fff7cc');
    }
  }
}

function drawGround(ctx, theme) {
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 336, PANEL_W, 52);
  ctx.fillStyle = 'rgba(255,209,102,0.14)';
  for (let i = 0; i < 9; i++) ctx.fillRect(18 + i * 68, 384, 34, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 12; i++) ctx.fillRect(6 + i * 52, 352 + (i % 3) * 10, 26, 3);
}

function drawLake(ctx, theme, alt) {

  const g = ctx.createLinearGradient(0, 388, 0, PANEL_H);
  g.addColorStop(0, theme.lakeHi);
  g.addColorStop(0.25, theme.lake);
  g.addColorStop(1, theme.skyTop);
  ctx.fillStyle = g;
  ctx.fillRect(0, 388, PANEL_W, PANEL_H - 388);

  // Shimmering reflection streaks, seeded so both panels match.
  const rand = mulberry32(99173);
  for (let i = 0; i < 70; i++) {
    const x = rand() * PANEL_W;
    const y = 392 + rand() * 54;
    const w = 8 + rand() * 30;
    ctx.globalAlpha = 0.12 + rand() * 0.3;
    ctx.fillStyle = i % 3 === 0 ? theme.glow : '#ffffff';
    ctx.fillRect(x, y, w, 2);
  }
  ctx.globalAlpha = 1;

  if (!alt.has('moon-reflection')) {
    for (let i = 0; i < 7; i++) {
      const w = 34 - i * 3.4;
      ctx.globalAlpha = 0.75 - i * 0.09;
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(512 - w / 2 + (i % 2 === 0 ? -3 : 3), 394 + i * 7.4, w, 3.2);
    }
    ctx.globalAlpha = 1;
  }

  // Sail boat, left.
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.moveTo(112, 412); ctx.lineTo(188, 412); ctx.lineTo(172, 428); ctx.lineTo(126, 428);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a1745';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(150, 412); ctx.lineTo(150, 356); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(150, 358); ctx.lineTo(150, 408); ctx.lineTo(184, 408);
  ctx.closePath();
  ctx.fillStyle = '#f7e7c3';
  ctx.fill();
  if (!alt.has('boat-sail')) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(150, 382, 40, 9);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(146, 366); ctx.lineTo(146, 408); ctx.lineTo(120, 408);
  ctx.closePath();
  ctx.fillStyle = '#ffd166';
  ctx.fill();

  // Lantern boat, right.
  ctx.fillStyle = '#3d2460';
  ctx.beginPath();
  ctx.moveTo(414, 416); ctx.lineTo(496, 416); ctx.lineTo(480, 432); ctx.lineTo(428, 432);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a1745';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(454, 416); ctx.lineTo(454, 378); ctx.stroke();
  if (!alt.has('boat-lantern')) lantern(ctx, 454, 394, 12, '#ffb84d');
  drawPerson(ctx, 474, 418, 0.55, '#31572c', '#ffd166');

  if (!alt.has('duck')) {
    ctx.fillStyle = '#f7e7c3';
    ctx.beginPath(); ctx.ellipse(320, 422, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 333, 414, 6.5, '#f7e7c3');
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath();
    ctx.moveTo(338, 414); ctx.lineTo(348, 416.5); ctx.lineTo(338, 419);
    ctx.closePath(); ctx.fill();
    circle(ctx, 335, 412.5, 1.5, '#17102e');
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(320, 429, 24, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawScene(ctx, themeIndex, alt) {
  const theme = THEMES[themeIndex % THEMES.length];
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  drawSky(ctx, theme, alt);
  drawHills(ctx, theme);
  drawFerris(ctx, theme, alt);
  drawPagoda(ctx, theme, alt);
  drawHouseAndTree(ctx, theme, alt);
  drawLanternStrings(ctx, alt);
  drawGround(ctx, theme);
  drawStalls(ctx, theme, alt);
  drawCrowdAndProps(ctx, theme, alt);
  drawLake(ctx, theme, alt);
  // Vignette to seat the picture in its frame.
  const v = ctx.createRadialGradient(300, 225, 240, 300, 225, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(8,4,24,0.34)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
