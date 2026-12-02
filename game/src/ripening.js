// Projects when each planted column will ripen if it is kept watered, from the same rules the
// night uses (half speed out of season or in spent soil). The calendar strip and the panel's
// "Ripening" list both read from it.
import { BED_COLS, BEDS, CROPS } from './config.js';
import { inSeason } from './calendar.js';
import { columnTiles, stageOf } from './garden.js';

export function nightsToRipe(tile, day) {
  const crop = CROPS[tile.crop];
  let age = tile.age;
  let d = day;
  let nights = 0;
  while (age < crop.days && nights < 60) {
    let rate = inSeason(crop, d) ? 1 : 0.5;
    if (tile.fertility <= 1) rate *= 0.5;
    age += rate;
    d += 1;
    nights += 1;
  }
  return nights;
}

/** One entry per planted, living column: its crop, and the day it ripens (today if ripe). */
export function ripeningSchedule(state) {
  const list = [];
  for (let bed = 0; bed < BEDS.length; bed += 1) {
    for (let col = 0; col < BED_COLS; col += 1) {
      const tiles = columnTiles(state, bed, col).filter((t) => t.crop && !t.dead);
      if (tiles.length === 0) continue;
      const t = tiles[0];
      const ripe = stageOf(t) === 4;
      const nights = ripe ? 0 : nightsToRipe(t, state.day);
      list.push({ bed, col, crop: t.crop, nights, day: state.day + nights, count: tiles.length });
    }
  }
  return list.sort((a, b) => a.nights - b.nights || a.bed - b.bed || a.col - b.col);
}

/** For the calendar: crop ids ripening on each future day number. */
export function ripeningByDay(state) {
  const map = new Map();
  for (const r of ripeningSchedule(state)) {
    if (r.nights === 0) continue;
    const set = map.get(r.day) ?? new Set();
    set.add(r.crop);
    map.set(r.day, set);
  }
  return map;
}
