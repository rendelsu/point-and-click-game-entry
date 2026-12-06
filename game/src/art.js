// Painted scenes for The Fog Bell: the foundry, the dock, and the bell tower, each drawn
// from layered gradients, shapes, and grain so the game needs no image files. A glint
// marks the hotspots that currently matter, so usable things look usable.

import { hasItem } from './inventory.js';

function makeRand(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

function grain(ctx, seed, count, alpha) {
  const rand = makeRand(seed);
  ctx.fillStyle = 'rgba(255, 244, 214,' + alpha + ')';
  for (let i = 0; i < count; i++) {
    ctx.fillRect(rand() * 1280, rand() * 540, 2, 2);
  }
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function blob(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stoneLines(ctx, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let y = 60; y < 400; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 40; x < 1280; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 400);
    ctx.stroke();
  }
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 260, 320, 640, 280, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(4,6,12,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 540);
}

function paintFoundry(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#3d2c34');
  wall.addColorStop(0.72, '#2a2029');
  wall.addColorStop(1, '#241a1e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 540);
  stoneLines(ctx, '#120d12', 0.5);
  const floor = ctx.createLinearGradient(0, 400, 0, 540);
  floor.addColorStop(0, '#4c3a2e');
  floor.addColorStop(1, '#2c2019');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 400, 1280, 140);
  ctx.strokeStyle = 'rgba(16,10,6,0.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x - 26, 540);
    ctx.stroke();
  }
  // furnace with a banked fire
  ctx.fillStyle = '#5b4a41';
  ctx.beginPath();
  ctx.roundRect(58, 168, 204, 262, 26);
  ctx.fill();
  ctx.fillStyle = '#4a3b34';
  ctx.fillRect(128, 92, 58, 92);
  ctx.fillStyle = '#17100d';
  ctx.beginPath();
  ctx.arc(160, 356, 62, Math.PI, 0);
  ctx.lineTo(222, 430);
  ctx.lineTo(98, 430);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 160, 392, 130, '#ff9a3c', 0.55);
  blob(ctx, 160, 404, 46, 16, '#ffb347', 0.85);
  blob(ctx, 138, 412, 22, 9, '#ff7a2e', 0.9);
  blob(ctx, 184, 410, 18, 8, '#ffd27a', 0.9);
  blob(ctx, 160, 468, 150, 22, '#ff9a3c', 0.13);
  // chalkboard with Bram's note
  ctx.fillStyle = '#6e4f30';
  ctx.fillRect(322, 106, 234, 162);
  ctx.fillStyle = '#2e4a3e';
  ctx.fillRect(334, 118, 210, 138);
  ctx.fillStyle = '#e9e4cf';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOWER BELL', 352, 148);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('PIN: OIL, THEN TAP', 352, 182);
  ctx.fillText('ROPE: FIT A NEW ONE', 352, 210);
  ctx.fillText('RING TILL SHE ANSWERS', 352, 238);
  // workbench with bell mould and hammer
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(592, 356, 196, 20);
  ctx.fillRect(606, 376, 16, 62);
  ctx.fillRect(758, 376, 16, 62);
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath();
  ctx.arc(648, 356, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5b4a41';
  ctx.fillRect(620, 348, 56, 9);
  if (!hasItem(state, 'hammer')) {
    ctx.save();
    ctx.translate(726, 342);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(-4, -4, 9, 34);
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(-19, -20, 38, 16);
    ctx.restore();
  }
  // shelf with jars and the oil can
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(830, 238, 164, 12);
  ctx.fillRect(830, 162, 164, 10);
  ctx.fillStyle = '#77879b';
  ctx.fillRect(842, 204, 26, 34);
  ctx.fillStyle = '#9b7a5a';
  ctx.fillRect(954, 200, 30, 38);
  if (!hasItem(state, 'oil')) {
    ctx.fillStyle = '#b8433a';
    ctx.beginPath();
    ctx.moveTo(898, 238);
    ctx.lineTo(904, 196);
    ctx.lineTo(930, 196);
    ctx.lineTo(936, 238);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7e2a24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(926, 196);
    ctx.lineTo(946, 172);
    ctx.stroke();
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath();
    ctx.arc(948, 170, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // hanging lamp and small bells
  ctx.strokeStyle = '#17100d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 54);
  ctx.stroke();
  glow(ctx, 640, 74, 190, '#ffd27a', 0.28);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(618, 66);
  ctx.lineTo(662, 66);
  ctx.lineTo(650, 48);
  ctx.lineTo(630, 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(640, 72, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a44';
  for (const bx of [452, 500, 548]) {
    ctx.beginPath();
    ctx.arc(bx, 52, 14, Math.PI, 0);
    ctx.lineTo(bx + 16, 70);
    ctx.lineTo(bx - 16, 70);
    ctx.closePath();
    ctx.fill();
  }
  // dock door with fogged glass
  ctx.fillStyle = '#54382a';
  ctx.beginPath();
  ctx.roundRect(1160, 196, 96, 306, 14);
  ctx.fill();
  ctx.fillStyle = '#cfe0e8';
  ctx.globalAlpha = 0.75;
  ctx.fillRect(1182, 224, 52, 74);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(1238, 362, 6, 0, Math.PI * 2);
  ctx.fill();
  grain(ctx, 11, 260, 0.05);
  vignette(ctx);
}

function paintDock(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, '#141f3a');
  sky.addColorStop(0.55, '#27395e');
  sky.addColorStop(1, '#1c2947');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 540);
  const rand = makeRand(23);
  ctx.fillStyle = '#dfe9f5';
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillRect(rand() * 1280, rand() * 220, 2, 2);
  }
  ctx.globalAlpha = 1;
  glow(ctx, 180, 84, 120, '#e9f1fb', 0.35);
  ctx.fillStyle = '#e9f1fb';
  ctx.beginPath();
  ctx.arc(180, 84, 30, 0, Math.PI * 2);
  ctx.fill();
  // water and the distant ship
  ctx.fillStyle = '#1d2f4d';
  ctx.fillRect(0, 316, 1280, 96);
  ctx.strokeStyle = 'rgba(190,214,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const y = 330 + i * 6;
    ctx.beginPath();
    ctx.moveTo(60 + (i % 5) * 210, y);
    ctx.lineTo(150 + (i % 5) * 210, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(16,22,38,0.85)';
  ctx.fillRect(1020, 288, 120, 22);
  ctx.fillRect(1068, 264, 10, 26);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(1034, 296, 5, 5);
  ctx.fillRect(1088, 296, 5, 5);
  // drifting fog
  const drift = (state.timeMs * 0.012) % 240;
  for (let i = 0; i < 5; i++) {
    blob(ctx, ((i * 300 + drift) % 1500) - 120, 270 + i * 26, 190, 26, '#cfdce8', 0.16);
  }
  // dock planks
  const floor = ctx.createLinearGradient(0, 400, 0, 540);
  floor.addColorStop(0, '#4a3b2c');
  floor.addColorStop(1, '#2b2118');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 400, 1280, 140);
  ctx.strokeStyle = 'rgba(14,9,5,0.6)';
  for (let y = 424; y < 540; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // foundry door, warm from inside
  ctx.fillStyle = '#54382a';
  ctx.beginPath();
  ctx.roundRect(16, 196, 94, 306, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.globalAlpha = 0.85;
  ctx.fillRect(38, 224, 50, 70);
  ctx.globalAlpha = 1;
  // fishing boat
  ctx.fillStyle = '#31435f';
  ctx.beginPath();
  ctx.moveTo(428, 380);
  ctx.lineTo(714, 380);
  ctx.lineTo(664, 438);
  ctx.lineTo(478, 438);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22344e';
  ctx.fillRect(428, 366, 286, 16);
  ctx.strokeStyle = '#17100d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(570, 366);
  ctx.lineTo(570, 252);
  ctx.stroke();
  ctx.fillStyle = '#cbb9a0';
  ctx.beginPath();
  ctx.moveTo(570, 262);
  ctx.lineTo(636, 360);
  ctx.lineTo(570, 360);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 686, 352, 70, '#ffd27a', 0.4);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(686, 352, 6, 0, Math.PI * 2);
  ctx.fill();
  // fish bucket
  ctx.fillStyle = '#77879b';
  ctx.beginPath();
  ctx.moveTo(240, 404);
  ctx.lineTo(320, 404);
  ctx.lineTo(308, 470);
  ctx.lineTo(252, 470);
  ctx.closePath();
  ctx.fill();
  if (!hasItem(state, 'fish') && !state.flags.catFed) {
    ctx.fillStyle = '#9fc4d8';
    ctx.beginPath();
    ctx.ellipse(280, 402, 20, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // rope crate
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(782, 362, 150, 108);
  ctx.strokeStyle = '#54382a';
  ctx.lineWidth = 5;
  ctx.strokeRect(782, 362, 150, 108);
  ctx.beginPath();
  ctx.moveTo(782, 362);
  ctx.lineTo(932, 470);
  ctx.moveTo(932, 362);
  ctx.lineTo(782, 470);
  ctx.stroke();
  ctx.fillStyle = '#e9e4cf';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROPE', 857, 402);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('BELL TOWER', 857, 422);
  ctx.textAlign = 'left';
  // signpost
  ctx.fillStyle = '#54382a';
  ctx.fillRect(1010, 240, 12, 232);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(968, 252, 120, 30);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('BELL TOWER \u2191', 976, 272);
  // tower silhouette and ladder
  ctx.fillStyle = '#141b2c';
  ctx.fillRect(1130, 60, 150, 442);
  ctx.strokeStyle = '#8fa0bd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1164, 120);
  ctx.lineTo(1164, 500);
  ctx.moveTo(1216, 120);
  ctx.lineTo(1216, 500);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let y = 140; y < 500; y += 30) {
    ctx.beginPath();
    ctx.moveTo(1164, y);
    ctx.lineTo(1216, y);
    ctx.stroke();
  }
  // lantern post
  glow(ctx, 372, 300, 90, '#ffd27a', 0.32);
  ctx.fillStyle = '#17100d';
  ctx.fillRect(368, 300, 7, 150);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(372, 292, 8, 0, Math.PI * 2);
  ctx.fill();
  grain(ctx, 37, 200, 0.04);
  vignette(ctx);
}

function paintTower(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#30303e');
  wall.addColorStop(1, '#1f1f29');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 540);
  stoneLines(ctx, '#101018', 0.55);
  const floor = ctx.createLinearGradient(0, 400, 0, 540);
  floor.addColorStop(0, '#3d3d4a');
  floor.addColorStop(1, '#26262f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 400, 1280, 140);
  // window with the approaching ship
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(1000, 76, 200, 222, 40);
  ctx.clip();
  ctx.fillStyle = '#27395e';
  ctx.fillRect(1000, 76, 200, 222);
  const done = [state.flags.pinOiled, state.flags.pinFree, state.flags.ropeFitted].filter(Boolean).length;
  const shipX = 1140 - done * 34;
  ctx.fillStyle = 'rgba(12,16,28,0.9)';
  ctx.fillRect(shipX, 232, 84, 16);
  ctx.fillRect(shipX + 34, 214, 8, 20);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(shipX + 10, 238, 4, 4);
  ctx.fillRect(shipX + 56, 238, 4, 4);
  blob(ctx, 1070, 180, 130, 30, '#cfdce8', 0.25);
  blob(ctx, 1120, 250, 150, 26, '#cfdce8', 0.2);
  ctx.restore();
  ctx.strokeStyle = '#17100d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(1000, 76, 200, 222, 40);
  ctx.stroke();
  // beam
  ctx.fillStyle = '#54382a';
  ctx.fillRect(300, 56, 640, 30);
  // the bell, swinging after it rings
  ctx.save();
  ctx.translate(640, 86);
  ctx.rotate(Math.sin(state.timeMs * 0.0042) * 0.17 * state.bellSwing);
  const bronze = ctx.createLinearGradient(-120, 0, 120, 0);
  bronze.addColorStop(0, '#6e5226');
  bronze.addColorStop(0.45, '#c9a86a');
  bronze.addColorStop(1, '#7a5c2e');
  ctx.fillStyle = bronze;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.bezierCurveTo(60, 60, 78, 150, 96, 250);
  ctx.lineTo(118, 292);
  ctx.lineTo(-118, 292);
  ctx.lineTo(-96, 250);
  ctx.bezierCurveTo(-78, 150, -60, 60, -26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(70,130,110,0.35)';
  blob(ctx, -52, 190, 26, 44, '#46826e', 0.4);
  blob(ctx, 58, 120, 18, 30, '#46826e', 0.35);
  ctx.fillStyle = '#4a3a1e';
  ctx.beginPath();
  ctx.arc(0, 300, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // pin mechanism
  ctx.fillStyle = '#3d3d4a';
  ctx.fillRect(356, 330, 22, 112);
  ctx.fillRect(420, 330, 22, 112);
  ctx.fillStyle = '#5b5b6a';
  ctx.beginPath();
  ctx.arc(399, 330, 30, 0, Math.PI * 2);
  ctx.fill();
  const pinShift = state.flags.pinFree ? 14 : 0;
  ctx.fillStyle = state.flags.pinOiled ? '#c8ccd4' : '#8a5a3a';
  ctx.fillRect(344 + pinShift, 322, 110, 15);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(348 + pinShift, 330, 10, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.pinOiled) blob(ctx, 399, 330, 26, 20, '#e8b13c', 0.3);
  // bell rope: frayed, then sound
  ctx.strokeStyle = state.flags.ropeFitted ? '#c9a86a' : '#9b8a6a';
  ctx.lineWidth = state.flags.ropeFitted ? 9 : 5;
  ctx.beginPath();
  ctx.moveTo(852, 86);
  ctx.lineTo(852, 470);
  ctx.stroke();
  if (!state.flags.ropeFitted) {
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(852, 430);
      ctx.lineTo(852 + dx, 472);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = '#a9874e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(852, 470, 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  // stairs down
  ctx.fillStyle = '#26262f';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(28 + i * 22, 330 + i * 34, 120 - i * 8, 18);
  }
  ctx.strokeStyle = '#17100d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(36, 320);
  ctx.lineTo(140, 470);
  ctx.stroke();
  grain(ctx, 53, 220, 0.04);
  vignette(ctx);
}

export function drawScene(ctx, state) {
  if (state.sceneId === 'foundry') paintFoundry(ctx, state);
  else if (state.sceneId === 'dock') paintDock(ctx, state);
  else paintTower(ctx, state);
}

export function drawHotspotGlints(ctx, state) {
  const f = state.flags;
  const points = [];
  if (state.sceneId === 'foundry') {
    if (!hasItem(state, 'hammer')) points.push([748, 330]);
    if (!hasItem(state, 'oil')) points.push([942, 168]);
    if (!f.readNote) points.push([528, 132]);
  } else if (state.sceneId === 'dock') {
    if (!hasItem(state, 'fish') && !f.catFed) points.push([296, 392]);
    if (f.catFed && !hasItem(state, 'rope') && !f.ropeFitted) points.push([916, 372]);
  } else {
    if (!f.pinFree) points.push([452, 306]);
    if (!f.ropeFitted) points.push([872, 200]);
    if (f.pinFree && f.ropeFitted && !f.bellRung) points.push([852, 300]);
  }
  const pulse = 0.55 + Math.sin(state.timeMs * 0.005) * 0.35;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  for (const [x, y] of points) {
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x + 3, y - 3);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x + 3, y + 3);
    ctx.lineTo(x, y + 9);
    ctx.lineTo(x - 3, y + 3);
    ctx.lineTo(x - 9, y);
    ctx.lineTo(x - 3, y - 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
