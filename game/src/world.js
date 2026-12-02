// The whole garden state and the one entry point for player actions: tools on a bed column,
// refilling the can, buying, selling and ending the day. Pure data, no drawing, so the screenshot
// autopilot and the live game run exactly the same rules.
import { CAN_MAX, CISTERN_MAX, COMPOST_PRICE, CROP_IDS, CROPS, STAMINA_MAX, START_COINS } from './config.js';
import { clearColumn, createBeds, harvestColumn, pour, refillCan, sow, spreadCompost } from './garden.js';
import { buySeeds, createMarket, sellOne } from './market.js';
import { runNight } from './night.js';
import { weatherFor } from './weather.js';

export function createWorld(seed) {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_IDS) {
    seeds[id] = 0;
    harvest[id] = 0;
  }
  Object.assign(seeds, { radish: 9, pea: 6, kale: 6 });
  const state = {
    seed,
    day: 0,
    weather: weatherFor(seed, 0),
    history: [],
    tiles: createBeds(),
    seeds,
    harvest,
    market: createMarket(),
    coins: START_COINS,
    compost: 4,
    stamina: STAMINA_MAX,
    can: CAN_MAX,
    cistern: CISTERN_MAX - 20,
    tool: 'can',
    seedPick: 'radish',
    cursor: { bed: 0, col: 0 },
    today: { poured: 0, sown: 0, harvested: 0, sold: 0, earned: 0, spent: 0 },
    message: '',
    pops: [],
    lastTally: null,
  };
  return state;
}

/** A floating note over a column; a newer one replaces the column's older one. */
function pop(state, text, bed, col, color) {
  state.pops = state.pops.filter((p) => p.bed !== bed || p.col !== col);
  state.pops.push({ text, bed, col, color, t: 0 });
}

/** Use the current tool on a bed column. Returns the event, or null when the action was refused. */
export function useTool(state, bed, col) {
  state.cursor = { bed, col };
  state.message = '';
  let ev = null;
  if (state.tool === 'can') ev = pour(state, bed, col);
  else if (state.tool === 'seed') ev = sow(state, bed, col, state.seedPick);
  else if (state.tool === 'sickle') ev = harvestColumn(state, bed, col);
  else if (state.tool === 'compost') ev = spreadCompost(state, bed, col);
  else if (state.tool === 'trowel') ev = clearColumn(state, bed, col);
  if (ev?.kind === 'harvest') pop(state, `+${ev.amount} ${CROPS[ev.id].name}`, bed, col, CROPS[ev.id].color);
  if (ev?.kind === 'sow') pop(state, `Sown ${ev.count} ${CROPS[ev.id].name}`, bed, col, '#f0dca8');
  if (ev?.kind === 'compost') pop(state, 'Soil +2', bed, col, '#c79a5b');
  return ev;
}

export function refill(state) {
  state.message = '';
  return refillCan(state);
}

export function selectTool(state, tool) {
  state.tool = tool;
}

export function cycleSeed(state, step) {
  const i = CROP_IDS.indexOf(state.seedPick);
  state.seedPick = CROP_IDS[(i + step + CROP_IDS.length) % CROP_IDS.length];
}

export function buySelected(state, id = state.seedPick) {
  const ok = buySeeds(state, id, 5);
  state.message = ok ? `Bought 5 ${CROPS[id].name} seed` : 'Not enough coins';
  return ok;
}

export function buyCompost(state) {
  if (state.coins < COMPOST_PRICE) {
    state.message = 'Not enough coins';
    return false;
  }
  state.coins -= COMPOST_PRICE;
  state.today.spent += COMPOST_PRICE;
  state.compost += 1;
  return true;
}

export function sell(state, id, all = false) {
  let coins = 0;
  do coins += sellOne(state, id);
  while (all && state.harvest[id] > 0);
  state.message = coins > 0 ? `Sold ${CROPS[id].name} for ${coins} coins` : `No ${CROPS[id].name} in the crate`;
  return coins;
}

export function endDay(state) {
  state.lastTally = runNight(state);
  state.pops = [];
  state.message = '';
  return state.lastTally;
}
