// Dialogue for The Fog Bell: spoken lines with a typewriter reveal, choices the player
// clicks, and the bar along the bottom that shows who is speaking and what they say.

export const DIALOGUE_LAYOUT = { x: 232, y: 556, w: 648, h: 150 };

export function say(state, speaker, lines, options = {}) {
  const list = Array.isArray(lines) ? lines : [lines];
  state.dialogue = {
    speaker,
    lines: list,
    index: 0,
    shown: state.shotMode ? Number.POSITIVE_INFINITY : 0,
    choices: options.choices ?? null,
    choosing: list.length === 0 && Boolean(options.choices),
    onDone: options.onDone ?? null,
  };
}

export function startOpeningDialogue(state) {
  say(state, 'Mira', [
    'Fog\u2019s coming in thick. If the ship can\u2019t hear the bell, she\u2019ll find the rocks the hard way.',
    'Bram left a note on the chalkboard. Start there.',
  ]);
}

export function updateDialogue(state, dtMs) {
  const d = state.dialogue;
  if (!d || d.choosing) return;
  const line = d.lines[d.index] ?? '';
  if (d.shown < line.length) d.shown = Math.min(line.length, d.shown + dtMs * 0.09);
}

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d || d.choosing) return;
  const line = d.lines[d.index] ?? '';
  if (d.shown < line.length) {
    d.shown = line.length;
    return;
  }
  if (d.index < d.lines.length - 1) {
    d.index += 1;
    d.shown = state.shotMode ? Number.POSITIVE_INFINITY : 0;
    return;
  }
  if (d.choices) {
    d.choosing = true;
    return;
  }
  finishDialogue(state);
}

export function finishDialogue(state) {
  const d = state.dialogue;
  state.dialogue = null;
  if (d && d.onDone) d.onDone(state);
}

export function choiceButtonAt(state, x, y) {
  const d = state.dialogue;
  if (!d || !d.choosing || !d.choices) return -1;
  const L = DIALOGUE_LAYOUT;
  for (let i = 0; i < d.choices.length; i++) {
    const bx = L.x + 18;
    const by = L.y + 52 + i * 34;
    if (x >= bx && x <= bx + 420 && y >= by && y <= by + 28) return i;
  }
  return -1;
}

function wrapLine(ctx, text, maxWidth) {
  const words = text.split(' ');
  const rows = [];
  let row = '';
  for (const word of words) {
    const next = row === '' ? word : row + ' ' + word;
    if (ctx.measureText(next).width > maxWidth && row !== '') {
      rows.push(row);
      row = word;
    } else {
      row = next;
    }
  }
  if (row !== '') rows.push(row);
  return rows;
}

export function drawDialogueBar(ctx, state) {
  const L = DIALOGUE_LAYOUT;
  ctx.fillStyle = '#232c42';
  ctx.strokeStyle = '#46536e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(L.x, L.y, L.w, L.h, 10);
  ctx.fill();
  ctx.stroke();
  const d = state.dialogue;
  if (!d) {
    ctx.fillStyle = '#8fa0bd';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click the floor to walk. Click a thing to use it.', L.x + 18, L.y + 34);
    return;
  }
  ctx.fillStyle = '#e8b13c';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker.toUpperCase(), L.x + 18, L.y + 26);
  if (d.choosing && d.choices) {
    ctx.font = '15px Georgia, serif';
    for (let i = 0; i < d.choices.length; i++) {
      const bx = L.x + 18;
      const by = L.y + 52 + i * 34;
      const hovered = state.mouse.x >= bx && state.mouse.x <= bx + 420 && state.mouse.y >= by && state.mouse.y <= by + 28;
      ctx.fillStyle = hovered ? '#4a5a78' : '#2c3752';
      ctx.strokeStyle = hovered ? '#e8b13c' : '#46536e';
      ctx.beginPath();
      ctx.roundRect(bx, by, 420, 28, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f3e9d2';
      ctx.fillText(d.choices[i].label, bx + 12, by + 19);
    }
    return;
  }
  const line = d.lines[d.index] ?? '';
  const visible = line.slice(0, Math.floor(d.shown));
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '17px Georgia, serif';
  const rows = wrapLine(ctx, visible, L.w - 36);
  for (let i = 0; i < rows.length && i < 4; i++) {
    ctx.fillText(rows[i], L.x + 18, L.y + 56 + i * 23);
  }
  if (d.shown >= line.length) {
    ctx.fillStyle = '#8fa0bd';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click \u25B8', L.x + L.w - 16, L.y + L.h - 14);
    ctx.textAlign = 'left';
  }
}
