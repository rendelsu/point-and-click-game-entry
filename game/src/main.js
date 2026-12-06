// The Fog Bell — boot and frame loop. Draws the painted scene, the characters, the
// verb bar, the dialogue, and the inventory strip; updates walking and dialogue each frame.

import { createGameState, objectiveFor, SCENE_HEIGHT } from './state.js';
import { currentScene } from './scenes.js';
import { drawHotspotGlints, drawScene } from './art.js';
import { drawBram, drawCat, drawMira, updateWalking } from './character.js';
import { drawDialogueBar, say, startOpeningDialogue, updateDialogue } from './dialogue.js';
import { drawInventoryStrip, ITEMS } from './inventory.js';
import { attachInput, cursorLabelFor, MUTE_BUTTON, PLAY_AGAIN_BUTTON, RESTART_BUTTON, VERBS, VERB_LAYOUT } from './input.js';
import { isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const state = createGameState();

function applyShot(shotName) {
  state.shotMode = shotName;
  state.flags.readNote = true;
  state.flags.askedHammer = true;
  if (shotName === 'cover') {
    state.inventory = ['oil', 'hammer'];
    state.mira.x = 716;
    state.mira.y = 488;
    state.mira.facing = 1;
    say(state, 'Bram', 'Oil the pin, tap it free, fit a sound rope — then ring her, Mira. The ship is listening for it.');
  } else if (shotName === 'dock') {
    state.sceneId = 'dock';
    state.flags.catFed = true;
    state.inventory = ['hammer', 'oil', 'rope'];
    state.mira.x = 648;
    state.mira.y = 500;
    say(state, 'Mira', 'Rope\u2019s ours. Cat\u2019s paid. Tower next.');
  } else if (shotName === 'tower') {
    state.sceneId = 'tower';
    state.flags.catFed = true;
    state.flags.pinOiled = true;
    state.flags.pinFree = true;
    state.flags.ropeFitted = true;
    state.inventory = ['hammer', 'oil'];
    state.mira.x = 712;
    state.mira.y = 510;
    say(state, 'Mira', 'Pin free, rope sound. Now — pull!');
  } else if (shotName === 'end') {
    state.sceneId = 'tower';
    state.flags.catFed = true;
    state.flags.pinOiled = true;
    state.flags.pinFree = true;
    state.flags.ropeFitted = true;
    state.flags.bellRung = true;
    state.inventory = ['hammer', 'oil'];
    state.mira.x = 640;
    state.mira.y = 512;
    state.ended = true;
    state.endingAt = 0;
    state.bellSwing = 0.7;
    state.stats.clicks = 47;
    state.stats.elapsedMs = 754000;
  }
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) applyShot(shotName);
else startOpeningDialogue(state);
attachInput(canvas, state);

function drawTopBar() {
  ctx.fillStyle = 'rgba(10, 14, 24, 0.72)';
  ctx.fillRect(0, 0, 1280, 46);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(currentScene(state).name, 16, 29);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#c9d4e8';
  ctx.fillText(objectiveFor(state), 250, 29);
  for (const [rect, label] of [
    [MUTE_BUTTON, isMuted() ? 'Sound: off' : 'Sound: on'],
    [RESTART_BUTTON, 'Restart'],
  ]) {
    ctx.fillStyle = '#232c42';
    ctx.strokeStyle = '#46536e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3e9d2';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 20);
    ctx.textAlign = 'left';
  }
}

function drawVerbBar() {
  const L = VERB_LAYOUT;
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('VERBS', L.x, L.y - 10);
  for (let i = 0; i < VERBS.length; i++) {
    const bx = L.x + (i % L.cols) * (L.w + L.gap);
    const by = L.y + Math.floor(i / L.cols) * (L.h + L.gap);
    const active = state.selectedVerb === VERBS[i].id;
    ctx.fillStyle = active ? '#4a5a78' : '#232c42';
    ctx.strokeStyle = active ? '#e8b13c' : '#46536e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, L.w, L.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3e9d2';
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(VERBS[i].label, bx + L.w / 2, by + 28);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#8fa0bd';
  ctx.font = '12px Georgia, serif';
  const hint = state.selectedItem ? 'Using ' + ITEMS[state.selectedItem].name + ' — click a target' : 'Double-click to run';
  ctx.fillText(hint, L.x, L.y + 132);
}

function drawHoverAndCursor() {
  const h = state.hoverHotspot;
  if (!h || state.dialogue || state.ended) return;
  const pulse = 0.55 + Math.sin(state.timeMs * 0.006) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = '#e8b13c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h, 10);
  ctx.stroke();
  ctx.restore();
  const label = cursorLabelFor(state);
  if (!label || !state.mouse.inside) return;
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(label).width + 22;
  const x = Math.min(state.mouse.x + 16, 1280 - w - 8);
  const y = Math.max(state.mouse.y - 40, 52);
  ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
  ctx.strokeStyle = '#e8b13c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e9d2';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 11, y + 20);
}

function formatElapsed(ms) {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return minutes + ':' + String(seconds).padStart(2, '0');
}

function drawEnding() {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#171e30';
  ctx.strokeStyle = '#e8b13c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(300, 120, 680, 440, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8b13c';
  ctx.font = '700 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE BELL RINGS', 640, 190);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '18px Georgia, serif';
  const bramLine = state.flags.askedHammer
    ? 'Bram: \u201CAsked, oiled, tapped, rung. That\u2019s a founder\u2019s apprentice.\u201D'
    : state.flags.apologized
      ? 'Bram: \u201CYou borrowed my hammer and brought back a harbor. We\u2019re square.\u201D'
      : 'Bram: \u201CNext time, ask. \u2026Fine work, though.\u201D';
  const lines = [
    'The fog bell tolls across the water.',
    'Out in the fog, the ship answers — and turns, safe, for the channel.',
    bramLine,
  ];
  if (state.flags.catFed) lines.push('The cat, fed and unbothered, watches the ship turn.');
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 640, 248 + i * 34);
  }
  ctx.fillStyle = '#8fa0bd';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Time ' + formatElapsed(state.stats.elapsedMs) + '  ·  Clicks ' + state.stats.clicks, 640, 420);
  const b = PLAY_AGAIN_BUTTON;
  ctx.fillStyle = '#4a5a78';
  ctx.strokeStyle = '#e8b13c';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('Play again', b.x + b.w / 2, b.y + 33);
  ctx.textAlign = 'left';
}

function drawFrame() {
  ctx.clearRect(0, 0, 1280, 720);
  drawScene(ctx, state);
  const cast = [];
  if (state.sceneId === 'foundry') cast.push({ y: 480, draw: () => drawBram(ctx, state) });
  if (state.sceneId === 'dock') cast.push({ y: state.flags.catFed ? 452 : 366, draw: () => drawCat(ctx, state) });
  cast.push({ y: state.mira.y, draw: () => drawMira(ctx, state) });
  cast.sort((a, b) => a.y - b.y);
  for (const member of cast) member.draw();
  drawHotspotGlints(ctx, state);
  drawHoverAndCursor();
  ctx.fillStyle = '#171e30';
  ctx.fillRect(0, SCENE_HEIGHT, 1280, 180);
  drawVerbBar();
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawTopBar();
  if (state.ended && state.timeMs >= state.endingAt) drawEnding();
}

let lastNow = performance.now();
let lastObjective = '';

function frame(now) {
  const dtMs = Math.min(now - lastNow, 50);
  lastNow = now;
  state.timeMs += dtMs;
  if (!state.ended) state.stats.elapsedMs = state.timeMs - state.stats.startedAt;
  if (updateWalking(state, dtMs) && state.mira.pendingAction) {
    const action = state.mira.pendingAction;
    state.mira.pendingAction = null;
    action();
  }
  updateDialogue(state, dtMs);
  if (state.flags.bellRung && state.bellSwing > 0) {
    state.bellSwing = Math.max(0, state.bellSwing - dtMs * 0.00008);
  }
  drawFrame();
  const objective = objectiveFor(state);
  if (objective !== lastObjective) {
    lastObjective = objective;
    statusLine.textContent = objective;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
