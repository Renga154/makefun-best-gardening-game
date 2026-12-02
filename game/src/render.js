// Paints one frame: the hillside, soil, every plant at its stage, the moisture meters, the tool
// in the gardener's hand, the floating harvest numbers, then the almanac strip, tool belt and
// panel, and the dusk or dawn overlays. Reads state, never changes it.
import { BED_COLS, BED_ROWS, BEDS, CROPS, TILE } from './config.js';
import { bedSummary, isWilted, stageOf } from './garden.js';
import { drawBackdrop, drawCistern, drawSoil } from './art/scenery.js';
import { drawPlant } from './art/plants.js';
import { drawCan, drawCompost, drawSeedBag, drawSickle, drawTrowel } from './art/icons.js';
import { box, label } from './art/shapes.js';
import { tileRect } from './layout.js';
import { drawCalendar } from './hud/calendar.js';
import { drawPanel } from './hud/panel.js';
import { drawToolbar } from './hud/toolbar.js';
import { drawDawnFade, drawDuskTint, drawHelpCard, drawTallyCard } from './hud/overlays.js';

const CAN_SCALE = 1.6;
const CAN_TILT = 0.55;

function drawPlates(ctx, state) {
  BEDS.forEach((b, i) => {
    const s = bedSummary(state, i);
    const text = `Bed ${i + 1} · ${s.main} · Soil ${s.soil}/5`;
    const y = i < 2 ? b.y - 36 : b.y - 32;
    const w = 236;
    const x = b.x + (BED_COLS * TILE - w) / 2;
    box(ctx, x, y, w, 24, 6, i < 2 ? '#5a3c22' : '#76746c', '#1c2618', 2);
    label(ctx, text, x + w / 2, y + 12.5, 15, '#f8efd8', { align: 'center' });
  });
}

function lookOf(tile) {
  if (tile.dead) return 'dead';
  return isWilted(tile) ? 'wilted' : 'ok';
}

function drawBeds(ctx, state) {
  for (const t of state.tiles) drawSoil(ctx, tileRect(t.bed, t.col, t.row), t);
  // a warm glow under everything ready to cut
  for (const t of state.tiles) {
    if (stageOf(t) !== 4 || t.dead) continue;
    const r = tileRect(t.bed, t.col, t.row);
    const g = ctx.createRadialGradient(r.x + 36, r.y + 44, 4, r.x + 36, r.y + 44, 36);
    g.addColorStop(0, 'rgba(255,214,90,0.45)');
    g.addColorStop(1, 'rgba(255,214,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  // plants back to front, a whole terrace row at a time, so tall ones overlap the row behind
  for (const pair of [[0, 1], [2, 3]]) {
    for (let row = 0; row < BED_ROWS; row += 1) {
      for (const bed of pair) {
        for (let col = 0; col < BED_COLS; col += 1) {
          const t = state.tiles.find((x) => x.bed === bed && x.col === col && x.row === row);
          if (!t.crop) continue;
          const r = tileRect(bed, col, row);
          drawPlant(ctx, t.crop, stageOf(t), r.x + r.w / 2, r.y + 58, CROPS[t.crop].color, lookOf(t));
        }
      }
    }
  }
  // each tile's 3-step moisture meter
  for (const t of state.tiles) {
    const r = tileRect(t.bed, t.col, t.row);
    box(ctx, r.x + 3, r.y + r.h - 11, 33, 9, 3, 'rgba(10,14,12,0.7)', null);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < t.moisture ? '#6cc3e8' : 'rgba(120,100,80,0.45)';
      ctx.fillRect(r.x + 5 + i * 10, r.y + r.h - 9, 9, 5);
    }
  }
}

function drawPops(ctx, state) {
  for (const p of state.pops) {
    const r = tileRect(p.bed, p.col, 1);
    const y = r.y + 10 - p.t * 40;
    ctx.globalAlpha = Math.max(0, Math.min(1, 1.6 - p.t));
    label(ctx, p.text, r.x + r.w / 2, y, 22, p.color === '#3f8f6a' ? '#7fd0aa' : p.color, { align: 'center', halo: 'rgba(12,18,14,0.95)' });
    ctx.globalAlpha = 1;
  }
}

function drawHoverColumn(ctx, col) {
  const r = tileRect(col.bed, col.col, 0);
  ctx.save();
  ctx.setLineDash([8, 5]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f2c94c';
  ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h * BED_ROWS - 4);
  ctx.restore();
}

/** The current tool, held at the pointer: the can's rose (or the blade) is the hotspot. */
function drawHeldTool(ctx, state, ui) {
  const m = ui.mouse;
  if (!m) return;
  if (state.tool === 'can') {
    const tilt = ui.pour > 0 ? CAN_TILT : 0.15;
    const a = -tilt;
    const rx = -45 * CAN_SCALE;
    const ry = -22 * CAN_SCALE;
    const ox = rx * Math.cos(a) - ry * Math.sin(a);
    const oy = rx * Math.sin(a) + ry * Math.cos(a);
    drawCan(ctx, m.x - ox, m.y - oy, CAN_SCALE, tilt, ui.pour > 0 ? Math.min(1, 0.6 + ui.pour) : 0);
    if (ui.pour > 0 && ui.hover) {
      // splash rings on the soil under the stream
      const r = tileRect(ui.hover.bed, ui.hover.col, 0);
      ctx.strokeStyle = 'rgba(190,232,250,0.8)';
      ctx.lineWidth = 2;
      for (const [dx, dy, rr] of [[0, 0, 12], [-8, 6, 7], [10, 4, 6]]) {
        ctx.beginPath();
        ctx.ellipse(m.x + dx, Math.max(m.y + 48, r.y + 30) + dy, rr, rr * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else if (state.tool === 'seed') drawSeedBag(ctx, m.x + 14, m.y + 10, 1.6, CROPS[state.seedPick].color);
  else if (state.tool === 'sickle') drawSickle(ctx, m.x + 16, m.y + 6, 1.8);
  else if (state.tool === 'compost') drawCompost(ctx, m.x + 16, m.y + 10, 1.6);
  else if (state.tool === 'trowel') drawTrowel(ctx, m.x + 10, m.y + 10, 1.7);
}

/**
 * ui: { mouse, hover, pour, phase: 'day' | 'dusk' | 'dawn', phaseT, tally, help }.
 * During dusk `state` is the copy of the garden taken as the day ended.
 */
export function drawFrame(ctx, state, ui) {
  ctx.clearRect(0, 0, 1280, 720);
  ctx.fillStyle = '#1b2420';
  ctx.fillRect(0, 0, 1280, 720);
  drawBackdrop(ctx);
  drawCistern(ctx, state.cistern);
  drawBeds(ctx, state);
  drawPlates(ctx, state);
  const day = ui.phase === 'day';
  if (day && ui.hover) drawHoverColumn(ctx, ui.hover);
  drawPops(ctx, state);
  drawCalendar(ctx, state);
  drawToolbar(ctx, state);
  if (ui.phase === 'dusk') {
    drawDuskTint(ctx, Math.min(1, ui.phaseT * 2.5));
    drawTallyCard(ctx, ui.tally);
  } else if (ui.help) drawHelpCard(ctx);
  else drawPanel(ctx, state, ui.hover);
  if (day && ui.hover) drawHeldTool(ctx, state, ui);
  if (ui.phase === 'dawn') drawDawnFade(ctx, Math.max(0, 1 - ui.phaseT * 1.6));
}
