// Characters for The Fog Bell: Mira (the player), Bram the bell-founder, and the harbor
// cat. Each is painted from simple shapes with a silhouette that reads at a glance, and
// Mira's walking is updated here so movement answers a click at once.

import { scaleAtY } from './state.js';

export function updateWalking(state, dtMs) {
  const m = state.mira;
  if (!m.walking) return false;
  const dx = m.targetX - m.x;
  const dy = m.targetY - m.y;
  const dist = Math.hypot(dx, dy);
  const speed = (m.running ? 540 : 300) * (dtMs / 1000);
  if (dist <= Math.max(speed, 2)) {
    m.x = m.targetX;
    m.y = m.targetY;
    m.walking = false;
    m.running = false;
    return true;
  }
  m.x += (dx / dist) * speed;
  m.y += (dy / dist) * speed;
  m.facing = dx < 0 ? -1 : 1;
  m.walkPhase += dtMs * (m.running ? 0.02 : 0.013);
  return false;
}

export function walkTo(state, x, y, run = false, onArrive = null) {
  const m = state.mira;
  m.targetX = x;
  m.targetY = y;
  m.walking = true;
  m.running = run;
  m.pendingAction = onArrive;
  if (x !== m.x) m.facing = x < m.x ? -1 : 1;
}

function drawShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawMira(ctx, state) {
  const m = state.mira;
  const s = scaleAtY(m.y);
  const bob = m.walking ? Math.abs(Math.sin(m.walkPhase)) * 3 : Math.sin(state.timeMs * 0.002) * 1.2;
  drawShadow(ctx, m.x, m.y, 30 * s);
  ctx.save();
  ctx.translate(m.x, m.y - bob * s);
  ctx.scale(m.facing * s, s);
  const swing = m.walking ? Math.sin(m.walkPhase) * 13 : 0;
  // legs and boots
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(swing, -6);
  ctx.moveTo(0, -46);
  ctx.lineTo(-swing, -6);
  ctx.stroke();
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(swing - 5, -9, 13, 6);
  ctx.fillRect(-swing - 5, -9, 13, 6);
  // teal coat
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath();
  ctx.moveTo(-15, -96);
  ctx.lineTo(15, -96);
  ctx.lineTo(19, -40);
  ctx.lineTo(-19, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#17635d';
  ctx.fillRect(-19, -48, 38, 6);
  // arm
  ctx.strokeStyle = '#1f7a72';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(11, -90);
  ctx.lineTo(16 + swing * 0.5, -58);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(16 + swing * 0.5, -56, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // head, hair bun, red scarf
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(1, -108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(-1, -116, 13, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-11, -122, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(8, -107, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-10, -97);
  ctx.lineTo(13, -97);
  ctx.lineTo(6, -86);
  ctx.lineTo(-14 - swing * 0.3, -82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBram(ctx, state) {
  const x = 1062;
  const y = 480;
  const s = 1.08;
  drawShadow(ctx, x, y, 36 * s);
  ctx.save();
  ctx.translate(x, y + Math.sin(state.timeMs * 0.0016) * 1.1);
  ctx.scale(-s, s);
  // legs
  ctx.strokeStyle = '#3d3428';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-8, -6);
  ctx.moveTo(8, -52);
  ctx.lineTo(11, -6);
  ctx.stroke();
  // broad torso with apron
  ctx.fillStyle = '#6e4f30';
  ctx.beginPath();
  ctx.moveTo(-24, -112);
  ctx.lineTo(24, -112);
  ctx.lineTo(27, -46);
  ctx.lineTo(-27, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath();
  ctx.moveTo(-15, -104);
  ctx.lineTo(15, -104);
  ctx.lineTo(18, -50);
  ctx.lineTo(-18, -50);
  ctx.closePath();
  ctx.fill();
  // arms: one on hip, one hanging
  ctx.strokeStyle = '#6e4f30';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-20, -104);
  ctx.lineTo(-32, -74);
  ctx.lineTo(-18, -62);
  ctx.moveTo(20, -104);
  ctx.lineTo(27, -66);
  ctx.stroke();
  // head and beard
  ctx.fillStyle = '#d99e6f';
  ctx.beginPath();
  ctx.arc(0, -126, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbb9a0';
  ctx.beginPath();
  ctx.arc(0, -114, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.fill();
  ctx.fillRect(-13, -122, 26, 8);
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(6, -127, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCat(ctx, state) {
  const fed = state.flags.catFed;
  const x = fed ? 512 : 854;
  const y = fed ? 452 : 366;
  const s = fed ? 0.95 : 0.85;
  drawShadow(ctx, x, y, 26 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const flick = Math.sin(state.timeMs * 0.004) * 6;
  // tail
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(20, -8);
  ctx.quadraticCurveTo(38, -14 + flick, 34, -30 + flick);
  ctx.stroke();
  // sitting body
  ctx.fillStyle = '#454b58';
  ctx.beginPath();
  ctx.ellipse(0, -16, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-12, -34, 11, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(-21, -40);
  ctx.lineTo(-19, -50);
  ctx.lineTo(-13, -42);
  ctx.moveTo(-8, -43);
  ctx.lineTo(-3, -51);
  ctx.lineTo(-1, -41);
  ctx.fill();
  // eyes
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.arc(-16, -34, 2, 0, Math.PI * 2);
  ctx.arc(-8, -34, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
