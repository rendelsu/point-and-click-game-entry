// Puzzle rules for The Fog Bell: what every verb and every item does on every hotspot.
// The chain follows the story — read Bram's note, borrow (or sneak) the hammer, take the
// oil, feed the cat, open the crate, oil the pin, tap it free, fit the rope, ring the bell.

import { say } from './dialogue.js';
import { addItem, hasItem, removeItem, ITEMS } from './inventory.js';
import { playBell, playError, playMeow, playPickup } from './audio.js';

function mira(state, lines) {
  say(state, 'Mira', lines);
}

function travelTo(state, sceneId, x, y) {
  state.sceneId = sceneId;
  state.mira.x = x;
  state.mira.y = y;
  state.mira.targetX = x;
  state.mira.targetY = y;
  state.mira.walking = false;
  state.mira.pendingAction = null;
  state.hoverHotspot = null;
}

function talkToBram(state) {
  const f = state.flags;
  if (f.tookHammerSneaky && !f.apologized) {
    say(state, 'Bram', ['Mira. My hammer walked off the bench. Funny how it walks when you\u2019re near.'], {
      choices: [
        {
          label: 'Sorry, Bram. I should have asked.',
          run: (s) => {
            s.flags.apologized = true;
            say(s, 'Bram', [
              'Hmph. Asked or not, the bell still needs ringing.',
              'Mind the crate cat on the dock. She sits on the tower rope like it\u2019s hers. Fish might move her.',
            ]);
          },
        },
        {
          label: 'It was urgent — the ship!',
          run: (s) => {
            s.flags.apologized = true;
            say(s, 'Bram', [
              'Urgent is fine. Asking is faster.',
              'Now: the tower rope is in the dock crate, and the cat owns the crate. A fish might change her mind.',
            ]);
          },
        },
      ],
    });
    return;
  }
  const choices = [
    {
      label: 'Ask about the bell',
      run: (s) => say(s, 'Bram', [
        'Tower bell\u2019s clapper pin is rusted stiff, and the rope\u2019s frayed through.',
        'Oil the pin first, then tap it free — never force dry iron. Fit a sound rope. Then pull, and keep pulling till she answers.',
      ]),
    },
  ];
  if (!hasItem(state, 'hammer') && !f.askedHammer) {
    choices.push({
      label: 'Ask to borrow the hammer',
      run: (s) => {
        s.flags.askedHammer = true;
        say(s, 'Bram', [
          'Course you can. Take the oil can off the shelf too.',
          'And Mira — the spare tower rope is in the dock crate. The cat sits on it. She respects fish.',
        ]);
      },
    });
  }
  choices.push({
    label: 'Ask about the rope',
    run: (s) => say(s, 'Bram', [
      'Dock crate, stencilled for the tower. Sound tarred rope, tower length.',
      'Only trouble is the cat. Feed her and she\u2019ll allow it.',
    ]),
  });
  choices.push({
    label: 'Leave',
    run: (s) => say(s, 'Bram', [f.apologized ? 'Go on, then. Ring her loud.' : 'Mind the fog, Mira.']),
  });
  const greeting = f.apologized
    ? 'Borrowed hammer treating you well?'
    : f.askedHammer
      ? 'Well? What does the bell need?'
      : 'Mira. Fog\u2019s thick and the ship\u2019s close. What do you need?';
  say(state, 'Bram', [greeting], { choices });
}

function ringTheBell(state) {
  state.flags.bellRung = true;
  state.bellSwing = 1;
  state.ended = true;
  state.endingAt = state.timeMs + 2600;
  playBell();
  mira(state, 'Now — ring!');
}

function missingForBell(state) {
  const f = state.flags;
  const missing = [];
  if (!f.pinOiled) missing.push('the pin wants oil');
  else if (!f.pinFree) missing.push('the oiled pin wants a tap');
  if (!f.ropeFitted) missing.push('the rope is still frayed');
  return missing;
}

export function interactWithHotspot(state, hotspot, verb, itemId) {
  const f = state.flags;
  const id = hotspot.id;

  if (itemId) {
    useItemOnHotspot(state, hotspot, itemId);
    return;
  }

  if (verb === 'look') {
    if (id === 'chalkboard') {
      f.readNote = true;
      mira(state, [hotspot.look, 'Oil, tap, rope. Right.']);
    } else if (id === 'pin') {
      mira(state, f.pinFree ? 'The pin sits free in its collar now, bright with oil.' : f.pinOiled ? 'Oiled and glistening. One good tap should free it.' : hotspot.look);
    } else if (id === 'rope') {
      mira(state, f.ropeFitted ? 'Sound tarred rope, knotted true. Ready to pull.' : hotspot.look);
    } else if (id === 'window') {
      const done = [f.pinOiled, f.pinFree, f.ropeFitted].filter(Boolean).length;
      mira(state, done >= 2 ? 'The ship\u2019s lights are big now, sliding for the rocks. No more time to waste.' : hotspot.look);
    } else if (id === 'crate') {
      mira(state, f.catFed ? 'The crate lid is loose now that its guard has retired.' : hotspot.look);
    } else {
      mira(state, hotspot.look);
    }
    return;
  }

  switch (id) {
    case 'hammer':
      if (verb === 'take') {
        if (hasItem(state, 'hammer')) { mira(state, 'Already in my pocket.'); return; }
        addItem(state, 'hammer');
        playPickup();
        if (f.askedHammer) {
          say(state, 'Bram', ['Mind the edge. Bring her back ringing.']);
        } else {
          f.tookHammerSneaky = true;
          mira(state, 'He won\u2019t mind. Probably. The ship won\u2019t wait for manners.');
        }
      } else if (verb === 'talk') mira(state, 'The hammer says nothing. Bram would have plenty to say.');
      else mira(state, hotspot.look);
      return;
    case 'oilcan':
      if (verb === 'take') {
        if (hasItem(state, 'oil')) { mira(state, 'Already carrying it.'); return; }
        addItem(state, 'oil');
        playPickup();
        mira(state, 'Oil can taken. Heavy enough to matter.');
      } else mira(state, hotspot.look);
      return;
    case 'bram':
      if (verb === 'talk') talkToBram(state);
      else if (verb === 'take') mira(state, 'Bram is not pocket-sized.');
      else mira(state, hotspot.look);
      return;
    case 'door-dock':
      if (verb === 'use') travelTo(state, 'dock', 150, 492);
      else mira(state, hotspot.look);
      return;
    case 'door-foundry':
      if (verb === 'use') travelTo(state, 'foundry', 1120, 492);
      else mira(state, hotspot.look);
      return;
    case 'ladder':
      if (verb === 'use') travelTo(state, 'tower', 182, 504);
      else mira(state, hotspot.look);
      return;
    case 'stairs':
      if (verb === 'use') travelTo(state, 'dock', 1176, 494);
      else mira(state, hotspot.look);
      return;
    case 'bucket':
      if (verb === 'take') {
        if (f.catFed) { mira(state, 'Empty now. The cat ate the evidence.'); return; }
        if (hasItem(state, 'fish')) { mira(state, 'One fish is enough. It\u2019s a bribe, not a banquet.'); return; }
        addItem(state, 'fish');
        playPickup();
        mira(state, 'One small fish, taken. Somebody on this dock will approve.');
      } else mira(state, hotspot.look);
      return;
    case 'cat':
      if (verb === 'talk') {
        playMeow();
        say(state, 'Cat', [f.catFed ? 'Mrrp. (Translation: the crate is yours.)' : 'Mrow. (Translation: the crate is mine. Unless… fish?)']);
      } else if (verb === 'take') mira(state, 'She has opinions about that. All of them sharp.');
      else mira(state, hotspot.look);
      return;
    case 'crate':
      if (verb === 'use' || verb === 'take') {
        if (!f.catFed) {
          playMeow();
          mira(state, 'The cat will not budge. She is guarding the rope with her whole self.');
          return;
        }
        if (hasItem(state, 'rope') || f.ropeFitted) { mira(state, 'Empty. The rope is already ours.'); return; }
        addItem(state, 'rope');
        playPickup();
        mira(state, 'Sound tarred rope, tower length. Exactly what the bell wants.');
      } else mira(state, hotspot.look);
      return;
    case 'pin':
      if (verb === 'use') {
        if (f.pinFree) mira(state, 'Free and oiled. The clapper can swing.');
        else if (f.pinOiled) mira(state, 'It wants a tap now — with the hammer, not my knuckles.');
        else mira(state, 'Rusted stiff. Oil first, then a tap. The note was clear.');
      } else if (verb === 'take') mira(state, 'Bolted into the collar. It stays; the rust goes.');
      else mira(state, hotspot.look);
      return;
    case 'rope':
      if (verb === 'use') {
        if (f.ropeFitted && f.pinFree) ringTheBell(state);
        else if (f.ropeFitted) mira(state, 'The rope is sound, but the clapper pin is still stuck. The bell would only sigh.');
        else mira(state, 'One hard pull would part this rope. Fit a sound one first.');
      } else mira(state, hotspot.look);
      return;
    case 'bell':
      if (verb === 'use') {
        if (f.pinFree && f.ropeFitted) ringTheBell(state);
        else {
          playError();
          mira(state, 'Not yet — ' + missingForBell(state).join(', and ') + '.');
        }
      } else if (verb === 'talk') mira(state, 'Soon, old girl. Soon.');
      else mira(state, hotspot.look);
      return;
    default:
      if (verb === 'talk') mira(state, 'No answer. It\u2019s not that kind of evening.');
      else if (verb === 'take') mira(state, 'That stays where it is.');
      else if (verb === 'use') mira(state, 'Nothing happens. Yet.');
      else mira(state, hotspot.look);
  }
}

function useItemOnHotspot(state, hotspot, itemId) {
  const f = state.flags;
  const id = hotspot.id;
  const itemName = ITEMS[itemId].name;

  if (id === 'pin' && itemId === 'oil') {
    if (f.pinFree) { mira(state, 'Already free. More oil would just be showing off.'); return; }
    if (f.pinOiled) { mira(state, 'Already oiled. It wants the hammer now.'); return; }
    f.pinOiled = true;
    playPickup();
    mira(state, 'Oil worked into the collar. The rust darkens and gives a little. Now the tap.');
    return;
  }
  if (id === 'pin' && itemId === 'hammer') {
    if (f.pinFree) { mira(state, 'Free already. Save the hammer\u2019s strength.'); return; }
    if (!f.pinOiled) {
      playError();
      mira(state, 'No — dry iron shatters. Oil first, then tap. Bram\u2019s note, Bram\u2019s rule.');
      return;
    }
    f.pinFree = true;
    playPickup();
    mira(state, 'Tap — and the pin slides free with a bright little click. The clapper can swing!');
    return;
  }
  if (id === 'rope' && itemId === 'rope') {
    if (f.ropeFitted) { mira(state, 'Already fitted and knotted true.'); return; }
    f.ropeFitted = true;
    removeItem(state, 'rope');
    playPickup();
    mira(state, f.pinFree ? 'New rope fitted. Everything is ready — pull!' : 'New rope fitted. Now the pin, and then we ring.');
    return;
  }
  if (id === 'cat' && itemId === 'fish') {
    removeItem(state, 'fish');
    f.catFed = true;
    playMeow();
    say(state, 'Cat', ['Mrrp-mrrp. (Translation: a fair price. The crate is yours.)']);
    return;
  }
  if (id === 'bell' && itemId === 'hammer') { mira(state, 'No. The bell is not the stuck part — the pin is.'); return; }
  if (id === 'bell' && itemId === 'oil') { mira(state, 'Oil goes on the pin, not the bell. She\u2019s polished enough.'); return; }
  if (id === 'bram' && itemId === 'fish') { say(state, 'Bram', ['For me? No — that fish has a cat\u2019s name on it.']); return; }
  if (id === 'bram' && itemId === 'hammer') {
    if (f.tookHammerSneaky && !f.apologized) { talkToBram(state); return; }
    say(state, 'Bram', ['Keep hold of it till she rings.']);
    return;
  }
  if (id === 'crate' && itemId === 'hammer') { mira(state, 'The crate opens by hand — once its guard is fed.'); return; }
  playError();
  mira(state, 'The ' + itemName + ' doesn\u2019t help with the ' + hotspot.label + '.');
}
