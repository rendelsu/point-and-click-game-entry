// Input for The Fog Bell: mouse and keyboard. A click walks Mira to the spot or to the
// thing clicked and then acts; the cursor names what will answer back; double-click runs.

import { clampToFloor, resetGameState, SCENE_HEIGHT, STAGE_WIDTH } from './state.js';
import { hotspotAt } from './scenes.js';
import { inventorySlotAt, ITEMS } from './inventory.js';
import { advanceDialogue, choiceButtonAt, say, startOpeningDialogue } from './dialogue.js';
import { interactWithHotspot } from './puzzles.js';
import { walkTo } from './character.js';
import { ensureAudio, playBlip, toggleMute } from './audio.js';

export const VERBS = [
  { id: 'look', label: 'Look' },
  { id: 'talk', label: 'Talk' },
  { id: 'take', label: 'Take' },
  { id: 'use', label: 'Use' },
];

export const VERB_LAYOUT = { x: 16, y: 556, w: 96, h: 44, gap: 10, cols: 2 };
export const MUTE_BUTTON = { x: 1084, y: 8, w: 96, h: 30 };
export const RESTART_BUTTON = { x: 1190, y: 8, w: 82, h: 30 };
export const PLAY_AGAIN_BUTTON = { x: 520, y: 472, w: 240, h: 52 };

export function verbButtonAt(x, y) {
  const L = VERB_LAYOUT;
  for (let i = 0; i < VERBS.length; i++) {
    const bx = L.x + (i % L.cols) * (L.w + L.gap);
    const by = L.y + Math.floor(i / L.cols) * (L.h + L.gap);
    if (x >= bx && x <= bx + L.w && y >= by && y <= by + L.h) return VERBS[i].id;
  }
  return null;
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function restart(state) {
  resetGameState(state);
  startOpeningDialogue(state);
}

export function cursorLabelFor(state) {
  const h = state.hoverHotspot;
  if (!h || state.dialogue || state.ended) return null;
  if (state.selectedItem) return 'Use ' + ITEMS[state.selectedItem].name + ' on ' + h.label;
  const verb = state.selectedVerb ?? h.defaultVerb;
  const label = VERBS.find((v) => v.id === verb)?.label ?? 'Use';
  return label + ' ' + h.label;
}

export function attachInput(canvas, state) {
  function stagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = stagePoint(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    state.hoverHotspot = p.y < SCENE_HEIGHT && !state.dialogue ? hotspotAt(state, p.x, p.y) : null;
    const clickable = state.hoverHotspot || verbButtonAt(p.x, p.y) || inventorySlotAt(p.x, p.y) >= 0 || state.dialogue;
    canvas.style.cursor = clickable ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.mouse.inside = false;
    state.hoverHotspot = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    ensureAudio();
    const p = stagePoint(event);
    state.stats.clicks += 1;

    if (inside(MUTE_BUTTON, p.x, p.y)) {
      toggleMute();
      return;
    }
    if (inside(RESTART_BUTTON, p.x, p.y)) {
      restart(state);
      return;
    }
    if (state.ended) {
      if (state.timeMs >= state.endingAt && inside(PLAY_AGAIN_BUTTON, p.x, p.y)) restart(state);
      else if (state.dialogue) advanceDialogue(state);
      return;
    }
    if (state.dialogue) {
      const choice = choiceButtonAt(state, p.x, p.y);
      if (choice >= 0) {
        const picked = state.dialogue.choices[choice];
        state.dialogue = null;
        playBlip();
        picked.run(state);
      } else {
        advanceDialogue(state);
      }
      return;
    }

    if (p.y >= SCENE_HEIGHT) {
      const verb = verbButtonAt(p.x, p.y);
      if (verb) {
        state.selectedVerb = state.selectedVerb === verb ? null : verb;
        state.selectedItem = null;
        playBlip();
        return;
      }
      const slot = inventorySlotAt(p.x, p.y);
      if (slot >= 0) {
        const itemId = state.inventory[slot];
        if (itemId) {
          if (state.selectedItem === itemId) {
            state.selectedItem = null;
            say(state, 'Mira', ITEMS[itemId].look);
          } else {
            state.selectedItem = itemId;
            state.selectedVerb = null;
            playBlip();
          }
        } else {
          state.selectedItem = null;
        }
      }
      return;
    }

    const hotspot = hotspotAt(state, p.x, p.y);
    if (hotspot) {
      const itemId = state.selectedItem;
      const verb = itemId ? 'use' : state.selectedVerb ?? hotspot.defaultVerb;
      walkTo(state, hotspot.stand.x, hotspot.stand.y, false, () => {
        interactWithHotspot(state, hotspot, verb, itemId);
        state.selectedItem = null;
        state.selectedVerb = null;
      });
      return;
    }
    const spot = clampToFloor(p.x, p.y);
    state.selectedItem = null;
    walkTo(state, spot.x, spot.y, false, null);
  });

  canvas.addEventListener('dblclick', () => {
    if (state.mira.walking) state.mira.running = true;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selectedItem = null;
      state.selectedVerb = null;
    } else if (event.key >= '1' && event.key <= '4') {
      state.selectedVerb = VERBS[Number(event.key) - 1].id;
      state.selectedItem = null;
    } else if (event.key === ' ' || event.key === 'Enter') {
      if (state.dialogue) advanceDialogue(state);
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      ensureAudio();
      toggleMute();
    }
  });
}
