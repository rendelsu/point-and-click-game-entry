// Inventory for The Fog Bell: the four things Mira can carry, their painted icons,
// and the strip along the bottom of the screen where the player picks one up to use.

export const ITEMS = {
  hammer: { id: 'hammer', name: 'hammer', look: 'Bram\u2019s hammer. Balanced, honest, heavy enough.' },
  oil: { id: 'oil', name: 'oil can', look: 'The good oil. A drop frees what rust has locked.' },
  fish: { id: 'fish', name: 'small fish', look: 'A small silver fish. Somebody on this dock would love it.' },
  rope: { id: 'rope', name: 'new rope', look: 'Sound tarred rope, coiled tight. Tower length, exactly.' },
};

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export const INVENTORY_LAYOUT = { x: 904, y: 556, slot: 72, gap: 10, cols: 4 };

export function inventorySlotAt(x, y) {
  const L = INVENTORY_LAYOUT;
  for (let i = 0; i < 8; i++) {
    const col = i % L.cols;
    const row = Math.floor(i / L.cols);
    const sx = L.x + col * (L.slot + L.gap);
    const sy = L.y + row * (L.slot + L.gap);
    if (x >= sx && x <= sx + L.slot && y >= sy && y <= sy + L.slot) return i;
  }
  return -1;
}

function paintHammer(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(-4, -6, 8, 34);
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(-17, -20, 34, 15);
  ctx.fillStyle = '#8f96a3';
  ctx.fillRect(-17, -20, 34, 4);
  ctx.restore();
}

function paintOilCan(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#b8433a';
  ctx.beginPath();
  ctx.moveTo(-13, 18);
  ctx.lineTo(-10, -8);
  ctx.lineTo(8, -8);
  ctx.lineTo(12, 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7e2a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -8);
  ctx.lineTo(18, -22);
  ctx.stroke();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.arc(19, -23, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintFish(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#9fc4d8';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(26, -9);
  ctx.lineTo(26, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(-12, -2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintRope(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  for (const r of [16, 10, 4]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#a9874e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, 10);
  ctx.quadraticCurveTo(24, 16, 20, 24);
  ctx.stroke();
  ctx.restore();
}

const ICON_PAINTERS = { hammer: paintHammer, oil: paintOilCan, fish: paintFish, rope: paintRope };

export function drawInventoryStrip(ctx, state) {
  const L = INVENTORY_LAYOUT;
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', L.x, L.y - 10);
  for (let i = 0; i < 8; i++) {
    const col = i % L.cols;
    const row = Math.floor(i / L.cols);
    const sx = L.x + col * (L.slot + L.gap);
    const sy = L.y + row * (L.slot + L.gap);
    const itemId = state.inventory[i];
    ctx.fillStyle = itemId && state.selectedItem === itemId ? '#4a5a78' : '#232c42';
    ctx.strokeStyle = itemId && state.selectedItem === itemId ? '#e8b13c' : '#46536e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx, sy, L.slot, L.slot, 8);
    ctx.fill();
    ctx.stroke();
    if (itemId) {
      ICON_PAINTERS[itemId](ctx, sx + L.slot / 2, sy + L.slot / 2 - 4);
      ctx.fillStyle = '#f3e9d2';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, sx + L.slot / 2, sy + L.slot - 7);
      ctx.textAlign = 'left';
    }
  }
}
