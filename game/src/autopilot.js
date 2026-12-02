// A gardener who plays by the real rules, used to stage the screenshots: each morning it cuts what
// is ripe, sells for seed money, sows its planting plan, feeds tired soil and waters the thirstiest
// columns until it runs out of stamina. Every action goes through world.js like a player's click.
import { BED_COLS, CROPS } from './config.js';
import { columnTiles, stageOf } from './garden.js';
import { buyCompost, buySelected, refill, sell, selectTool, useTool } from './world.js';

/**
 * The planting plan: for each of the 20 bed columns (bed * 5 + col), the crops it gets and the
 * first day each may go in. A one-shot crop that is harvested makes room for the next entry.
 */
export const PLAN = [
  // Bed 1: spring radish, then sunflowers staggered into summer, then leeks and radish for autumn.
  [['radish', 0], ['sunflower', 10], ['leek', 19]],
  [['radish', 0], ['sunflower', 11], ['leek', 19]],
  [['radish', 1], ['sunflower', 12], ['radish', 21]],
  [['radish', 1], ['sunflower', 14], ['radish', 21]],
  [['radish', 2], ['sunflower', 16], ['leek', 21]],
  // Bed 2: tomatoes, one column a day so every stage shows.
  [['pea', 1], ['tomato', 9]],
  [['radish', 3], ['tomato', 11]],
  [['radish', 4], ['tomato', 13]],
  [['radish', 5], ['tomato', 15]],
  [['radish', 6], ['tomato', 17]],
  // Bed 3: pumpkins for the autumn, flanked by leeks.
  [['kale', 0]],
  [['kale', 0]],
  [['pumpkin', 12], ['leek', 24]],
  [['pumpkin', 13]],
  [['pumpkin', 14]],
  // Bed 4: peas and kale that regrow, radish catch crops, autumn leeks.
  [['pea', 0]],
  [['pea', 2]],
  [['radish', 7], ['pumpkin', 15]],
  [['radish', 8], ['leek', 19]],
  [['radish', 9], ['leek', 21]],
];

const KEEP_IN_CRATE = 4;

function columnCrop(state, index) {
  const bed = Math.floor(index / BED_COLS);
  const col = index % BED_COLS;
  return { bed, col, tiles: columnTiles(state, bed, col) };
}

function nextSowing(state, index) {
  const plan = PLAN[index];
  let pick = null;
  for (const [id, day] of plan) if (day <= state.day) pick = id;
  return pick;
}

export function harvestAll(state, limit = Infinity) {
  let done = 0;
  for (let i = 0; i < PLAN.length && done < limit; i += 1) {
    const { bed, col, tiles } = columnCrop(state, i);
    if (tiles.some((t) => stageOf(t) === 4 && !t.dead)) {
      selectTool(state, 'sickle');
      if (useTool(state, bed, col)) done += 1;
    }
  }
  return done;
}

export function sellSurplus(state) {
  for (const id of Object.keys(state.harvest)) {
    while (state.harvest[id] > KEEP_IN_CRATE) sell(state, id);
  }
}

export function clearDead(state) {
  for (let i = 0; i < PLAN.length; i += 1) {
    const { bed, col, tiles } = columnCrop(state, i);
    if (tiles.some((t) => t.dead)) {
      selectTool(state, 'trowel');
      useTool(state, bed, col);
    }
  }
}

export function sowPlan(state) {
  for (let i = 0; i < PLAN.length; i += 1) {
    const { bed, col, tiles } = columnCrop(state, i);
    const id = nextSowing(state, i);
    if (!id || !tiles.some((t) => !t.crop)) continue;
    // A planned crop replaces a different one only when the column is empty.
    if (tiles.some((t) => t.crop && t.crop !== id)) continue;
    const empty = tiles.filter((t) => !t.crop).length;
    while (state.seeds[id] < empty && buySelected(state, id));
    state.seedPick = id;
    selectTool(state, 'seed');
    useTool(state, bed, col);
  }
}

export function feedSoil(state) {
  for (let i = 0; i < PLAN.length; i += 1) {
    const { bed, col, tiles } = columnCrop(state, i);
    if (!tiles.some((t) => t.crop) || !tiles.some((t) => t.fertility <= 2)) continue;
    if (state.compost <= 0 && !buyCompost(state)) return;
    selectTool(state, 'compost');
    useTool(state, bed, col);
  }
}

/** Columns that need water tonight, thirstiest first. */
export function thirstyColumns(state) {
  const list = [];
  for (let i = 0; i < PLAN.length; i += 1) {
    const { bed, col, tiles } = columnCrop(state, i);
    let need = 0;
    for (const t of tiles) if (t.crop && !t.dead) need = Math.max(need, CROPS[t.crop].thirst - t.moisture);
    if (need > 0) list.push({ bed, col, need });
  }
  return list.sort((a, b) => b.need - a.need || a.bed - b.bed || a.col - b.col);
}

/** Water thirsty columns; stop after `limit` pours or when stamina, can and cistern give out. */
export function waterThirsty(state, limit = Infinity) {
  let poured = 0;
  for (let pass = 0; pass < 3; pass += 1) {
    for (const { bed, col } of thirstyColumns(state)) {
      if (poured >= limit || state.stamina <= 0) return poured;
      if (state.can === 0 && (state.stamina < 2 || !refill(state))) return poured;
      selectTool(state, 'can');
      if (useTool(state, bed, col)) poured += 1;
    }
  }
  return poured;
}

export function morning(state) {
  harvestAll(state);
  sellSurplus(state);
  clearDead(state);
  sowPlan(state);
  feedSoil(state);
}

export function playDay(state) {
  morning(state);
  waterThirsty(state);
}
