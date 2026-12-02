// The right-hand panel: purse, the seed shed (packets with counts and prices), the harvest crates
// (counts and today's market price), the ripening list and a card describing the column under
// the cursor.
import { COMPOST_PRICE, CROP_IDS, CROPS, MOISTURE_MAX, FERTILITY_MAX, SEASONS } from '../config.js';
import { inSeason } from '../calendar.js';
import { columnTiles, isWilted, STAGE_NAMES, stageOf } from '../garden.js';
import { priceOf } from '../market.js';
import { ripeningSchedule } from '../ripening.js';
import { drawCoin, drawCompost, drawCrate, drawDrop, drawPacket } from '../art/icons.js';
import { drawProduce } from '../art/plants.js';
import { box, disc, label, OUTLINE } from '../art/shapes.js';
import { cell, CRATES_Y, PANEL, SEEDS_Y } from '../layout.js';
import { SEASON_COLORS } from './calendar.js';

function heading(ctx, text, hint, y) {
  label(ctx, text, PANEL.x + 10, y, 16, '#f2c94c', { halo: null });
  if (hint) label(ctx, hint, PANEL.x + PANEL.w - 10, y, 13, '#b9b29c', { align: 'right', weight: 'normal', halo: null });
}

function drawSeeds(ctx, state) {
  heading(ctx, 'SEED SHED', 'Q/E pick · B buy 5', SEEDS_Y - 14);
  CROP_IDS.forEach((id, i) => {
    const c = cell(i, SEEDS_Y);
    const crop = CROPS[id];
    const picked = state.seedPick === id;
    box(ctx, c.x, c.y, c.w, c.h, 6, picked ? '#3a4a3a' : '#26302c', picked ? '#f2c94c' : '#3d4d47', picked ? 2.5 : 1.5);
    if (!inSeason(crop, state.day)) ctx.globalAlpha = 0.55;
    drawPacket(ctx, id, crop.color, c.x + 5, c.y + 6, 34, 46);
    ctx.globalAlpha = 1;
    const n = state.seeds[id] ?? 0;
    label(ctx, `×${n}`, c.x + 44, c.y + 17, n > 9 ? 16 : 19, n > 0 ? '#f3ecd8' : '#7f8a80');
    label(ctx, `${crop.seed}c`, c.x + 44, c.y + 37, 14, '#e0c890', { weight: 'normal' });
    crop.seasons.forEach((si, k) => disc(ctx, c.x + 48 + k * 11, c.y + 52, 4, SEASON_COLORS[si], OUTLINE, 1));
  });
  const c = cell(7, SEEDS_Y);
  box(ctx, c.x, c.y, c.w, c.h, 6, '#26302c', '#3d4d47', 1.5);
  drawCompost(ctx, c.x + 22, c.y + 30, 1);
  label(ctx, `×${state.compost}`, c.x + 44, c.y + 17, state.compost > 9 ? 16 : 19, '#f3ecd8');
  label(ctx, `${COMPOST_PRICE}c`, c.x + 44, c.y + 37, 14, '#e0c890', { weight: 'normal' });
  label(ctx, 'C buy', c.x + 44, c.y + 52, 11, '#b9b29c', { weight: 'normal', halo: null });
}

function drawCrates(ctx, state) {
  heading(ctx, 'HARVEST CRATES', 'click to sell', CRATES_Y - 14);
  CROP_IDS.forEach((id, i) => {
    const c = cell(i, CRATES_Y);
    const n = state.harvest[id] ?? 0;
    box(ctx, c.x, c.y, c.w, c.h, 6, n > 0 ? '#2e2a22' : '#26302c', n > 0 ? '#8a6a42' : '#3d4d47', 1.5);
    drawCrate(ctx, id, n, c.x + 4, c.y + 10, 38, 46);
    label(ctx, `×${n}`, c.x + 44, c.y + 17, n > 9 ? 16 : 19, n > 0 ? '#f3ecd8' : '#7f8a80');
    const price = priceOf(state.market, id, state.day);
    const low = state.market.factor[id] < 0.95;
    label(ctx, `${price}c${low ? '↓' : ''}`, c.x + 46, c.y + 40, 15, low ? '#e8a080' : '#9ee08a', { weight: 'normal' });
  });
  const c = cell(7, CRATES_Y);
  box(ctx, c.x, c.y, c.w, c.h, 6, '#26302c', '#3d4d47', 1.5);
  label(ctx, 'Sold today', c.x + 6, c.y + 14, 12, '#b9b29c', { weight: 'normal', halo: null });
  label(ctx, `${state.today.sold}`, c.x + 6, c.y + 34, 18, '#f3ecd8');
  label(ctx, `+${state.today.earned}c`, c.x + 6, c.y + 52, 14, '#f2c94c', { halo: null });
}

function drawRipening(ctx, state, top) {
  heading(ctx, 'RIPENING', 'if kept watered', top);
  const all = ripeningSchedule(state);
  const ripe = all.filter((r) => r.nights === 0);
  const coming = all.filter((r) => r.nights > 0).slice(0, ripe.length > 0 ? 4 : 5);
  let first = top + 22;
  if (all.length === 0) label(ctx, 'Nothing sown yet: pick seeds (2) and click a bed', PANEL.x + 12, first, 14, '#b9b29c', { weight: 'normal', halo: null });
  if (ripe.length > 0) {
    label(ctx, `Ready to cut: ${ripe.length} row${ripe.length === 1 ? '' : 's'}`, PANEL.x + 12, first, 16, '#f2c94c', { halo: null });
    const kinds = [...new Set(ripe.map((r) => r.crop))];
    kinds.slice(0, 6).forEach((id, k) => drawProduce(ctx, id, PANEL.x + 214 + k * 22, first, 9));
    first += 23;
  }
  coming.forEach((r, i) => {
    const y = first + i * 23;
    drawProduce(ctx, r.crop, PANEL.x + 22, y, 9);
    label(ctx, CROPS[r.crop].name, PANEL.x + 38, y, 16, '#f3ecd8', { halo: null });
    label(ctx, `Bed ${r.bed + 1} · col ${r.col + 1}`, PANEL.x + 146, y, 14, '#b9b29c', { weight: 'normal', halo: null });
    const when = r.nights === 0 ? 'ripe now' : r.nights === 1 ? 'tomorrow' : `in ${r.nights} days`;
    label(ctx, when, PANEL.x + PANEL.w - 10, y, 15, r.nights === 0 ? '#f2c94c' : '#9ee08a', { align: 'right', halo: null });
  });
}

function drawInspect(ctx, state, col, top) {
  box(ctx, PANEL.x + 6, top, PANEL.w - 12, PANEL.y + PANEL.h - top - 6, 8, '#1a221f', '#3d4d47', 1.5);
  if (!col) {
    label(ctx, 'Point at a bed column to inspect it', PANEL.x + 18, top + 22, 14, '#b9b29c', { weight: 'normal', halo: null });
    return;
  }
  const tiles = columnTiles(state, col.bed, col.col);
  const t = tiles.find((x) => x.crop) ?? tiles[0];
  const moisture = Math.min(...tiles.map((x) => x.moisture));
  const soil = Math.round(tiles.reduce((a, x) => a + x.fertility, 0) / tiles.length);
  if (t.crop) {
    const crop = CROPS[t.crop];
    const st = stageOf(t);
    const look = t.dead ? 'Dead' : isWilted(t) ? 'Wilting' : STAGE_NAMES[st];
    label(ctx, `Bed ${col.bed + 1} · ${crop.name}`, PANEL.x + 18, top + 18, 18, crop.color);
    label(ctx, look, PANEL.x + PANEL.w - 18, top + 18, 16, t.dead || isWilted(t) ? '#e8a080' : '#f2c94c', { align: 'right' });
    const grown = Math.min(crop.days, Math.floor(t.age));
    label(ctx, `${grown}/${crop.days} days · drinks ${crop.thirst}/night · ${crop.regrow ? `regrows in ${crop.regrow}` : 'one harvest'}`, PANEL.x + 18, top + 42, 13, '#d8d0b8', { weight: 'normal', halo: null });
    const seasons = crop.seasons.map((i) => SEASONS[i]).join(' & ');
    label(ctx, `${seasons} crop${inSeason(crop, state.day) ? '' : ' · off season, half speed'}`, PANEL.x + 18, top + 60, 13, inSeason(crop, state.day) ? '#9ee08a' : '#e8a080', { weight: 'normal', halo: null });
  } else {
    label(ctx, `Bed ${col.bed + 1} · bare soil`, PANEL.x + 18, top + 18, 18, '#d8c09a');
  }
  label(ctx, 'Water', PANEL.x + 18, top + 84, 14, '#b9b29c', { weight: 'normal', halo: null });
  for (let i = 0; i < MOISTURE_MAX; i += 1) drawDrop(ctx, PANEL.x + 70 + i * 16, top + 86, 5, i < moisture);
  label(ctx, 'Soil', PANEL.x + 140, top + 84, 14, '#b9b29c', { weight: 'normal', halo: null });
  for (let i = 0; i < FERTILITY_MAX; i += 1) disc(ctx, PANEL.x + 180 + i * 14, top + 84, 5, i < soil ? '#c79a5b' : '#2e2a22', OUTLINE, 1);
  if (state.message) label(ctx, state.message, PANEL.x + 18, top + 110, 13, '#ffd27a', { weight: 'normal', halo: null });
  else drawSoilLegend(ctx, PANEL.x + 18, top + 112);
}

const SOIL_LEGEND = [['#b48a5c', 'dry'], ['#8a6038', 'damp'], ['#5e3d22', 'moist'], ['#3a2414', 'soaked']];

function drawSoilLegend(ctx, x, y) {
  SOIL_LEGEND.forEach(([color, name], i) => {
    box(ctx, x + i * 78, y - 8, 16, 16, 3, color, OUTLINE, 1);
    label(ctx, name, x + i * 78 + 21, y, 13, '#b9b29c', { weight: 'normal', halo: null });
  });
}

export function drawPanel(ctx, state, inspectCol) {
  box(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10, '#1e2624', '#3d4d47', 2);
  drawCoin(ctx, PANEL.x + 24, PANEL.y + 22, 13);
  label(ctx, `${state.coins}`, PANEL.x + 44, PANEL.y + 23, 24, '#f2c94c');
  label(ctx, 'coins', PANEL.x + 54 + String(state.coins).length * 14, PANEL.y + 25, 14, '#b9b29c', { weight: 'normal', halo: null });
  label(ctx, 'MOSSBANK TERRACES', PANEL.x + PANEL.w - 12, PANEL.y + 23, 14, '#86a65a', { align: 'right', halo: null });
  drawSeeds(ctx, state);
  drawCrates(ctx, state);
  drawRipening(ctx, state, CRATES_Y + 146);
  drawInspect(ctx, state, inspectCol, CRATES_Y + 270);
}
