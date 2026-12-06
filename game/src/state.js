// Game state for The Fog Bell: one plain object every other module reads and mutates.
// Flags remember what the player did (asked Bram first, fed the cat) so dialogue can react.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const SCENE_HEIGHT = 540;
export const FLOOR_TOP = 400;
export const FLOOR_BOTTOM = 532;

export function createGameState() {
  return {
    sceneId: 'foundry',
    mira: {
      x: 420,
      y: 478,
      targetX: 420,
      targetY: 478,
      walking: false,
      running: false,
      facing: 1,
      walkPhase: 0,
      pendingAction: null,
    },
    inventory: [],
    selectedItem: null,
    selectedVerb: null,
    hoverHotspot: null,
    mouse: { x: 0, y: 0, inside: false },
    dialogue: null,
    flags: {
      readNote: false,
      askedHammer: false,
      tookHammerSneaky: false,
      apologized: false,
      bramWarned: false,
      catFed: false,
      pinOiled: false,
      pinFree: false,
      ropeFitted: false,
      bellRung: false,
    },
    stats: { clicks: 0, startedAt: 0, elapsedMs: 0 },
    bellSwing: 0,
    ended: false,
    endingAt: 0,
    shotMode: null,
    timeMs: 0,
  };
}

export function resetGameState(state) {
  const fresh = createGameState();
  fresh.stats.startedAt = state.timeMs;
  Object.assign(state, fresh);
  return state;
}

export function scaleAtY(y) {
  const t = (y - FLOOR_TOP) / (FLOOR_BOTTOM - FLOOR_TOP);
  return 0.72 + Math.max(0, Math.min(1, t)) * 0.38;
}

export function clampToFloor(x, y) {
  return {
    x: Math.max(48, Math.min(STAGE_WIDTH - 48, x)),
    y: Math.max(FLOOR_TOP + 18, Math.min(FLOOR_BOTTOM, y)),
  };
}

export function objectiveFor(state) {
  const f = state.flags;
  if (f.bellRung) return 'The bell rings. The ship turns safe.';
  if (f.pinFree && f.ropeFitted) return 'Objective: pull the rope — ring the fog bell!';
  if (state.inventory.includes('rope')) return 'Objective: climb the tower — oil the pin, tap it free, fit the rope.';
  if (state.inventory.includes('oil') && state.inventory.includes('hammer')) return 'Objective: find a sound rope for the bell.';
  if (f.readNote) return 'Objective: oil the rusted pin and replace the frayed rope.';
  return 'Objective: ring the fog bell before the ship reaches the rocks.';
}
