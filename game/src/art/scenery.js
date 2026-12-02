// The hillside itself: two mossy terraces with a dry-stone retaining wall between them, gravel
// paths, the wooden bed frames, soil that darkens as it gets wetter, and the rain-fed cistern.
// The static backdrop is painted once to an offscreen canvas.
import { BED_COLS, BED_ROWS, BEDS, CISTERN_MAX, PALETTE, TILE } from '../config.js';
import { createRandom } from '../random.js';
import { CISTERN_BOX, TOP_H } from '../layout.js';
import { box, disc, label, OUTLINE } from './shapes.js';

export const WALL = { y: 336, h: 66 };
const SOIL = ['#b48a5c', '#8a6038', '#5e3d22', '#3a2414'];

let backdrop = null;

function paintBackdrop() {
  const c = document.createElement('canvas');
  c.width = 920;
  c.height = 720;
  const ctx = c.getContext('2d');
  const rnd = createRandom(4242);
  // terraces
  const upper = ctx.createLinearGradient(0, TOP_H, 0, WALL.y);
  upper.addColorStop(0, '#36503a');
  upper.addColorStop(1, '#4b6b3f');
  ctx.fillStyle = upper;
  ctx.fillRect(0, TOP_H, 920, WALL.y - TOP_H);
  const lower = ctx.createLinearGradient(0, WALL.y + WALL.h, 0, 720);
  lower.addColorStop(0, '#4a6a3e');
  lower.addColorStop(1, '#3a5634');
  ctx.fillStyle = lower;
  ctx.fillRect(0, WALL.y + WALL.h, 920, 720 - WALL.y - WALL.h);
  // moss speckle and grass tufts
  for (let i = 0; i < 1400; i += 1) {
    const x = rnd() * 920;
    const y = TOP_H + rnd() * (720 - TOP_H);
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(134,166,90,0.35)' : 'rgba(30,50,32,0.35)';
    ctx.fillRect(x, y, 2 + rnd() * 3, 2 + rnd() * 2);
  }
  ctx.strokeStyle = 'rgba(150,190,100,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 220; i += 1) {
    const x = rnd() * 920;
    const y = TOP_H + 8 + rnd() * (720 - TOP_H);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 7);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 6);
    ctx.stroke();
  }
  // gravel paths between the beds
  for (const [y0, y1] of [[TOP_H + 6, WALL.y - 4], [WALL.y + WALL.h + 4, 640]]) {
    ctx.fillStyle = '#6d6a5c';
    ctx.fillRect(446, y0, 36, y1 - y0);
    for (let i = 0; i < 160; i += 1) disc(ctx, 448 + rnd() * 32, y0 + rnd() * (y1 - y0), 1 + rnd() * 2, rnd() < 0.5 ? '#8c887a' : '#55524a', null);
  }
  // the dry-stone retaining wall
  ctx.fillStyle = '#3e3d38';
  ctx.fillRect(0, WALL.y, 920, WALL.h);
  let y = WALL.y + 3;
  for (let row = 0; row < 3; row += 1) {
    let x = -rnd() * 30;
    const h = 19;
    while (x < 920) {
      const w = 34 + rnd() * 34;
      const shade = 96 + Math.floor(rnd() * 30);
      box(ctx, x + 1, y, w - 3, h - 2, 5, `rgb(${shade},${shade - 4},${shade - 12})`, '#2a2924', 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x + 4, y + 2, w - 10, 3);
      x += w;
    }
    y += h + 1;
  }
  // moss over the wall's top and in its joints
  for (let i = 0; i < 260; i += 1) {
    const x = rnd() * 920;
    const yy = WALL.y + (rnd() < 0.7 ? rnd() * 8 : rnd() * WALL.h);
    disc(ctx, x, yy, 2 + rnd() * 4, rnd() < 0.5 ? PALETTE.moss : PALETTE.mossLight, null);
  }
  // fog drifting over the upper slope
  for (let i = 0; i < 5; i += 1) {
    const g = ctx.createRadialGradient(120 + i * 190, TOP_H + 20, 10, 120 + i * 190, TOP_H + 20, 140);
    g.addColorStop(0, 'rgba(220,232,224,0.16)');
    g.addColorStop(1, 'rgba(220,232,224,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, TOP_H, 920, 120);
  }
  // bed frames: sleepers with corner posts
  for (const b of BEDS) {
    const w = BED_COLS * TILE;
    const h = BED_ROWS * TILE;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(b.x - 6, b.y + 4, w + 20, h + 14);
    box(ctx, b.x - 10, b.y - 10, w + 20, h + 20, 4, PALETTE.wood, OUTLINE, 2);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.5;
    for (const yy of [b.y - 5, b.y + h + 5]) {
      ctx.beginPath();
      ctx.moveTo(b.x - 6, yy);
      ctx.lineTo(b.x + w + 6, yy);
      ctx.stroke();
    }
    for (const [px, py] of [[b.x - 12, b.y - 12], [b.x + w - 2, b.y - 12], [b.x - 12, b.y + h - 2], [b.x + w - 2, b.y + h - 2]]) {
      box(ctx, px, py, 14, 14, 3, PALETTE.woodDark, OUTLINE, 1.5);
    }
  }
  return c;
}

export function drawBackdrop(ctx) {
  if (!backdrop) backdrop = paintBackdrop();
  ctx.drawImage(backdrop, 0, 0);
}

/** One tile of soil: colour by moisture, cracks when dry, a sheen where the can went today. */
export function drawSoil(ctx, r, tile) {
  const m = tile.moisture;
  ctx.fillStyle = SOIL[m];
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // clods
  const seed = (r.x * 7 + r.y * 13) | 0;
  for (let i = 0; i < 9; i += 1) {
    const px = r.x + 6 + ((seed * (i + 3) * 37) % (r.w - 12));
    const py = r.y + 6 + ((seed * (i + 5) * 53) % (r.h - 12));
    ctx.fillStyle = m >= 2 ? 'rgba(0,0,0,0.22)' : 'rgba(255,240,210,0.18)';
    ctx.fillRect(px, py, 4, 3);
  }
  if (m === 0) {
    ctx.strokeStyle = 'rgba(70,45,25,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + 20);
    ctx.lineTo(r.x + 26, r.y + 30);
    ctx.lineTo(r.x + 22, r.y + 46);
    ctx.moveTo(r.x + 26, r.y + 30);
    ctx.lineTo(r.x + 44, r.y + 26);
    ctx.lineTo(r.x + 60, r.y + 36);
    ctx.moveTo(r.x + 44, r.y + 26);
    ctx.lineTo(r.x + 48, r.y + 12);
    ctx.stroke();
  }
  if (m === 3) {
    ctx.fillStyle = 'rgba(120,190,230,0.22)';
    ctx.beginPath();
    ctx.ellipse(r.x + 46, r.y + 50, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (tile.watered) {
    ctx.fillStyle = 'rgba(140,210,240,0.16)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  ctx.strokeStyle = 'rgba(20,12,6,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
}

/** The cistern at the end of the lower terrace and the spring pipe that feeds it. */
export function drawCistern(ctx, level) {
  const c = CISTERN_BOX;
  // bamboo pipe from the spring above
  ctx.fillStyle = '#9db45a';
  ctx.fillRect(c.x + c.w / 2 - 4, TOP_H + 40, 8, c.y - TOP_H - 40);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(c.x + c.w / 2 - 4, TOP_H + 40, 8, c.y - TOP_H - 40);
  for (let y = TOP_H + 70; y < c.y; y += 46) {
    ctx.fillStyle = '#6d8436';
    ctx.fillRect(c.x + c.w / 2 - 5, y, 10, 4);
  }
  disc(ctx, c.x + c.w / 2, TOP_H + 38, 14, '#6c6a64', OUTLINE, 1.5);
  disc(ctx, c.x + c.w / 2, TOP_H + 38, 7, '#4f9fc0', null);
  // stone tank
  box(ctx, c.x - 4, c.y - 6, c.w + 8, c.h + 12, 6, '#6c6a64', OUTLINE, 2);
  box(ctx, c.x + 2, c.y, c.w - 4, c.h, 3, '#1f2a2c', null);
  const fill = Math.round(((c.h - 4) * level) / CISTERN_MAX);
  const g = ctx.createLinearGradient(0, c.y + c.h - fill, 0, c.y + c.h);
  g.addColorStop(0, '#6cc3e8');
  g.addColorStop(1, '#2c6f94');
  ctx.fillStyle = g;
  ctx.fillRect(c.x + 4, c.y + c.h - 2 - fill, c.w - 8, fill);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(c.x + 4, c.y + c.h - 2 - fill, c.w - 8, 2);
  label(ctx, String(level), c.x + c.w / 2, c.y + c.h - 16, 16, '#f3ecd8', { align: 'center' });
}
