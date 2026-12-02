// Screen geometry shared by the renderer and the input: where every tile, button, packet and
// crate sits on the 1280 x 720 canvas, and what lies under a given point.
import { BED_COLS, BED_ROWS, BEDS, CROP_IDS, TILE, TOOLS } from './config.js';

export const TOP_H = 64;
export const PANEL = { x: 920, y: 72, w: 348, h: 640 };
export const TOOLBAR = { x: 16, y: 640, w: 892, h: 72 };
export const CISTERN_BOX = { x: 866, y: 420, w: 42, h: 200 };

export function tileRect(bed, col, row) {
  const b = BEDS[bed];
  return { x: b.x + col * TILE, y: b.y + row * TILE, w: TILE, h: TILE };
}

export function bedRect(bed) {
  const b = BEDS[bed];
  return { x: b.x, y: b.y, w: BED_COLS * TILE, h: BED_ROWS * TILE };
}

export function toolSlot(i) {
  return { x: TOOLBAR.x + 8 + i * 70, y: TOOLBAR.y + 6, w: 62, h: 60 };
}

export const END_DAY = { x: TOOLBAR.x + TOOLBAR.w - 126, y: TOOLBAR.y + 8, w: 118, h: 56 };

const CELL_W = 82;
const CELL_H = 62;
export const SEEDS_Y = PANEL.y + 62;
export const CRATES_Y = PANEL.y + 222;

/** Packet and crate cells: 4 to a row, 2 rows; the 8th seed cell is the compost sack. */
export function cell(i, top) {
  return { x: PANEL.x + 8 + (i % 4) * (CELL_W + 2), y: top + Math.floor(i / 4) * (CELL_H + 6), w: CELL_W, h: CELL_H };
}

export function columnAt(x, y) {
  for (let b = 0; b < BEDS.length; b += 1) {
    const r = bedRect(b);
    if (x >= r.x && x < r.x + r.w && y >= r.y - 40 && y < r.y + r.h) {
      return { bed: b, col: Math.floor((x - r.x) / TILE) };
    }
  }
  return null;
}

function inside(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

/** What a click at x,y means: a column, a tool, a packet, a crate, the compost sack or End Day. */
export function hitTest(x, y) {
  const column = columnAt(x, y);
  if (column) return { kind: 'column', ...column };
  for (let i = 0; i < TOOLS.length; i += 1) if (inside(toolSlot(i), x, y)) return { kind: 'tool', tool: TOOLS[i].id };
  if (inside(END_DAY, x, y)) return { kind: 'endDay' };
  for (let i = 0; i < CROP_IDS.length; i += 1) {
    if (inside(cell(i, SEEDS_Y), x, y)) return { kind: 'packet', id: CROP_IDS[i] };
    if (inside(cell(i, CRATES_Y), x, y)) return { kind: 'crate', id: CROP_IDS[i] };
  }
  if (inside(cell(7, SEEDS_Y), x, y)) return { kind: 'compostSack' };
  if (inside(CISTERN_BOX, x, y)) return { kind: 'cistern' };
  return null;
}
