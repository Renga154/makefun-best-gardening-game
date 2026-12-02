// The night: what happens between End Day and the next dawn. Crops drink and grow, dry ones wilt
// and die, the soil dries in the heat, prices recover, and dawn brings the new day's weather.
import { CISTERN_MAX, CROPS, MOISTURE_MAX, RAIN_TO_CISTERN, SPRING_TRICKLE, STAMINA_MAX } from './config.js';
import { inSeason, seasonIndex } from './calendar.js';
import { stageOf } from './garden.js';
import { recoverPrices } from './market.js';
import { forecast, weatherFor } from './weather.js';

/** Run the night after `state.day` and wake to the next day. Returns the dusk tally. */
export function runNight(state) {
  const tonight = state.weather;
  const tally = { day: state.day, grew: 0, ripened: 0, wilted: 0, died: 0, frost: 0, sold: state.today.sold, earned: state.today.earned, harvested: state.today.harvested };

  for (const t of state.tiles) {
    if (!t.crop || t.dead) continue;
    const crop = CROPS[t.crop];
    const thirst = tonight === 'cloud' ? Math.max(1, crop.thirst - 1) : crop.thirst;
    if (t.moisture >= thirst) {
      const before = stageOf(t);
      t.moisture -= thirst;
      t.dry = 0;
      let rate = 1;
      if (!inSeason(crop, state.day)) rate *= 0.5;
      if (t.fertility <= 1) rate *= 0.5;
      t.age += rate;
      tally.grew += 1;
      if (before < 4 && stageOf(t) === 4) tally.ripened += 1;
    } else {
      t.dry += 1;
      if (t.dry >= 3) {
        t.dead = true;
        tally.died += 1;
      } else if (t.dry === 2) tally.wilted += 1;
    }
  }
  if (tonight === 'heat') for (const t of state.tiles) t.moisture = Math.max(0, t.moisture - 1);
  for (const t of state.tiles) t.watered = false;
  recoverPrices(state.market);

  // Dawn.
  state.day += 1;
  state.weather = weatherFor(state.seed, state.day);
  state.history.push(tonight);
  state.cistern = Math.min(CISTERN_MAX, state.cistern + SPRING_TRICKLE);
  if (state.weather === 'rain') {
    state.cistern = Math.min(CISTERN_MAX, state.cistern + RAIN_TO_CISTERN);
    for (const t of state.tiles) t.moisture = Math.min(MOISTURE_MAX, t.moisture + 2);
  }
  if (state.weather === 'frost') {
    for (const t of state.tiles) {
      if (t.crop && !t.dead && t.crop !== 'leek' && t.crop !== 'kale') {
        t.dead = true;
        tally.frost += 1;
      }
    }
  }
  state.stamina = STAMINA_MAX;
  state.today = { poured: 0, sown: 0, harvested: 0, sold: 0, earned: 0, spent: 0 };
  tally.tomorrow = state.weather;
  tally.coins = state.coins;
  tally.cistern = state.cistern;
  tally.newSeason = seasonIndex(state.day) !== seasonIndex(tally.day) ? seasonIndex(state.day) : -1;
  tally.outlook = forecast(state.seed, state.day);
  return tally;
}
