// Scene definitions for The Fog Bell: each painted room, its exits, and its hotspots.
// A hotspot is a rectangle Mira can act on, the spot she stands on to use it, the verb a
// plain click means, and the line she says when she only looks. Puzzle rules live in puzzles.js.

function hotspot(id, label, rect, stand, defaultVerb, look) {
  return { id, label, rect, stand, defaultVerb, look };
}

export const SCENES = {
  foundry: {
    id: 'foundry',
    name: 'The Bell Foundry',
    hotspots: [
      hotspot('furnace', 'furnace', { x: 52, y: 168, w: 210, h: 262 }, { x: 312, y: 478 }, 'look',
        'The furnace is banked for the night. Tomorrow we cast the new harbor bell — tonight, the old one has to ring.'),
      hotspot('chalkboard', 'chalk note', { x: 322, y: 108, w: 232, h: 158 }, { x: 438, y: 462 }, 'look',
        'Bram\u2019s chalk hand: \u201CTower bell won\u2019t ring. Pin rusted stiff — oil it, then tap it free. Rope frayed through — fit a sound one.\u201D'),
      hotspot('hammer', 'hammer', { x: 596, y: 318, w: 190, h: 96 }, { x: 692, y: 484 }, 'take',
        'Bram\u2019s good hammer, head polished by ten thousand bells.'),
      hotspot('oilcan', 'oil can', { x: 826, y: 138, w: 168, h: 128 }, { x: 908, y: 472 }, 'take',
        'A squat oil can, still heavy. The good oil, for pins and hinges.'),
      hotspot('bram', 'Bram', { x: 1004, y: 238, w: 118, h: 238 }, { x: 972, y: 486 }, 'talk',
        'Bram, master bell-founder. Arms like bell ropes, heart like warm bronze.'),
      hotspot('door-dock', 'door to the dock', { x: 1156, y: 192, w: 104, h: 312 }, { x: 1176, y: 492 }, 'use',
        'The dock door. Fog presses against the glass.'),
    ],
  },
  dock: {
    id: 'dock',
    name: 'The Harbor Dock',
    hotspots: [
      hotspot('door-foundry', 'foundry door', { x: 14, y: 192, w: 96, h: 312 }, { x: 118, y: 492 }, 'use',
        'Back into the warm foundry.'),
      hotspot('bucket', 'fish bucket', { x: 232, y: 396, w: 96, h: 76 }, { x: 304, y: 502 }, 'take',
        'The day\u2019s catch, silver in the lantern light. One small fish on top.'),
      hotspot('boat', 'fishing boat', { x: 416, y: 248, w: 306, h: 196 }, { x: 572, y: 494 }, 'look',
        'Old Marta\u2019s boat, riding low. Out in the fog, a ship\u2019s horn, closer than it should be.'),
      hotspot('crate', 'crate', { x: 776, y: 354, w: 158, h: 118 }, { x: 852, y: 504 }, 'use',
        'A tarred crate, stencilled ROPE — BELL TOWER.'),
      hotspot('cat', 'cat', { x: 796, y: 292, w: 118, h: 74 }, { x: 852, y: 504 }, 'talk',
        'A harbor cat, sitting on the crate like she owns the tide. She does.'),
      hotspot('signpost', 'signpost', { x: 984, y: 228, w: 70, h: 240 }, { x: 1020, y: 502 }, 'look',
        '\u201CBELL TOWER \u2191 — in fog, ring until the ship answers.\u201D'),
      hotspot('ladder', 'tower ladder', { x: 1136, y: 108, w: 116, h: 392 }, { x: 1180, y: 494 }, 'use',
        'Iron rungs up the tower wall, wet with fog.'),
    ],
  },
  tower: {
    id: 'tower',
    name: 'The Bell Tower',
    hotspots: [
      hotspot('stairs', 'stairs down', { x: 24, y: 292, w: 118, h: 228 }, { x: 148, y: 504 }, 'use',
        'Down to the dock, and the fog.'),
      hotspot('pin', 'rusted pin', { x: 326, y: 292, w: 138, h: 150 }, { x: 402, y: 504 }, 'look',
        'The clapper pin, rusted stiff in its collar. Oil first, then a tap — never force dry iron.'),
      hotspot('bell', 'fog bell', { x: 512, y: 78, w: 256, h: 318 }, { x: 640, y: 512 }, 'use',
        'The fog bell, green with age, older than the harbor. Its voice has turned a hundred ships.'),
      hotspot('rope', 'bell rope', { x: 814, y: 168, w: 78, h: 316 }, { x: 856, y: 504 }, 'look',
        'The bell rope, frayed to a few threads. One hard pull would part it.'),
      hotspot('window', 'window', { x: 996, y: 72, w: 208, h: 228 }, { x: 1082, y: 494 }, 'look',
        'Fog, and through it the ship\u2019s lights, sliding toward the rocks.'),
    ],
  },
};

export function currentScene(state) {
  return SCENES[state.sceneId];
}

export function hotspotAt(state, x, y) {
  const scene = currentScene(state);
  let found = null;
  for (const h of scene.hotspots) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) found = h;
  }
  return found;
}

export function hotspotById(state, id) {
  return currentScene(state).hotspots.find((h) => h.id === id) ?? null;
}
