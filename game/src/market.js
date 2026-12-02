// The village market: each sale pushes that crop's price down, prices recover overnight, and
// produce sold out of its season fetches a premium.
import { CROPS, CROP_IDS } from './config.js';
import { inSeason } from './calendar.js';

const SALE_DROP = 0.94;
const FLOOR = 0.45;
const RECOVERY = 0.5;
const OFF_SEASON = 1.3;

export function createMarket() {
  const factor = {};
  for (const id of CROP_IDS) factor[id] = 1;
  return { factor };
}

export function priceOf(market, id, day) {
  const crop = CROPS[id];
  const premium = inSeason(crop, day) ? 1 : OFF_SEASON;
  return Math.max(1, Math.round(crop.sell * market.factor[id] * premium));
}

/** Sell one unit of produce `id` from the crate; returns the coins earned (0 if the crate is empty). */
export function sellOne(state, id) {
  if ((state.harvest[id] ?? 0) <= 0) return 0;
  const coins = priceOf(state.market, id, state.day);
  state.harvest[id] -= 1;
  state.coins += coins;
  state.today.sold += 1;
  state.today.earned += coins;
  state.market.factor[id] = Math.max(FLOOR, state.market.factor[id] * SALE_DROP);
  return coins;
}

/** Buy `count` packets of seed `id`; returns false when the purse is too light. */
export function buySeeds(state, id, count = 5) {
  const cost = CROPS[id].seed * count;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[id] = (state.seeds[id] ?? 0) + count;
  state.today.spent += cost;
  return true;
}

export function recoverPrices(market) {
  for (const id of CROP_IDS) market.factor[id] += (1 - market.factor[id]) * RECOVERY;
}
