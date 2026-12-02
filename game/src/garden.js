// The beds and what the hand tools do to them. Every tool works on one bed column (3 tiles): the
// can pours over it, the seed bag sows its empty tiles, the sickle cuts its ripe crops, compost
// feeds its soil and the trowel clears it. Each use costs 1 stamina.
import { BED_COLS, BED_ROWS, BEDS, CAN_MAX, CROPS, COMPOST_GAIN, FERTILITY_MAX, MOISTURE_MAX, POUR_MOISTURE } from './config.js';

export const STAGE_NAMES = ['Sown', 'Sprout', 'Leafy', 'Budding', 'Ripe'];

export function createBeds() {
  const tiles = [];
  for (let b = 0; b < BEDS.length; b += 1) {
    for (let c = 0; c < BED_COLS; c += 1) {
      for (let r = 0; r < BED_ROWS; r += 1) {
        tiles.push({ bed: b, col: c, row: r, crop: null, age: 0, moisture: 1, fertility: 3, dry: 0, dead: false, watered: false });
      }
    }
  }
  return tiles;
}

export function columnTiles(state, bed, col) {
  return state.tiles.filter((t) => t.bed === bed && t.col === col);
}

/** Growth stage 0..4 of a planted tile (Sown, Sprout, Leafy, Budding, Ripe). */
export function stageOf(tile) {
  if (!tile.crop) return -1;
  if (tile.age < 1) return 0;
  const r = tile.age / CROPS[tile.crop].days;
  if (r >= 1) return 4;
  if (r < 0.34) return 1;
  if (r < 0.67) return 2;
  return 3;
}

export function isWilted(tile) {
  return Boolean(tile.crop) && !tile.dead && tile.dry >= 2;
}

function spend(state) {
  if (state.stamina <= 0) {
    state.message = 'Too tired: end the day (Enter)';
    return false;
  }
  state.stamina -= 1;
  return true;
}

export function pour(state, bed, col) {
  if (state.can <= 0) {
    state.message = 'The can is empty: refill at the cistern (R)';
    return null;
  }
  if (!spend(state)) return null;
  state.can -= 1;
  for (const t of columnTiles(state, bed, col)) {
    t.moisture = Math.min(MOISTURE_MAX, t.moisture + POUR_MOISTURE);
    t.watered = true;
  }
  state.today.poured += 1;
  return { kind: 'pour', bed, col };
}

export function refillCan(state) {
  const need = CAN_MAX - state.can;
  const take = Math.min(need, state.cistern);
  if (need === 0) {
    state.message = 'The can is already full';
    return null;
  }
  if (take === 0) {
    state.message = 'The cistern is dry: wait for rain';
    return null;
  }
  if (!spend(state)) return null;
  state.can += take;
  state.cistern -= take;
  return { kind: 'refill', amount: take };
}

export function sow(state, bed, col, id) {
  const empty = columnTiles(state, bed, col).filter((t) => !t.crop);
  if (empty.length === 0) {
    state.message = 'No empty soil in that column';
    return null;
  }
  if ((state.seeds[id] ?? 0) <= 0) {
    state.message = `No ${CROPS[id].name} seed left: buy more (B)`;
    return null;
  }
  if (!spend(state)) return null;
  let sown = 0;
  for (const t of empty) {
    if ((state.seeds[id] ?? 0) <= 0) break;
    state.seeds[id] -= 1;
    Object.assign(t, { crop: id, age: 0, dry: 0, dead: false });
    sown += 1;
  }
  state.today.sown += sown;
  return { kind: 'sow', bed, col, id, count: sown };
}

export function harvestColumn(state, bed, col) {
  const ripe = columnTiles(state, bed, col).filter((t) => stageOf(t) === 4 && !t.dead);
  if (ripe.length === 0) {
    state.message = 'Nothing ripe in that column yet';
    return null;
  }
  if (!spend(state)) return null;
  let total = 0;
  const id = ripe[0].crop;
  for (const t of ripe) {
    const crop = CROPS[t.crop];
    const amount = crop.yield + (t.fertility >= 4 ? 1 : 0);
    state.harvest[t.crop] = (state.harvest[t.crop] ?? 0) + amount;
    total += amount;
    t.fertility = Math.max(0, Math.min(FERTILITY_MAX, t.fertility - crop.feed));
    if (crop.regrow > 0) t.age = crop.days - crop.regrow;
    else Object.assign(t, { crop: null, age: 0, dry: 0 });
  }
  state.today.harvested += total;
  return { kind: 'harvest', bed, col, id, amount: total };
}

export function spreadCompost(state, bed, col) {
  if (state.compost <= 0) {
    state.message = 'The compost heap is empty: clear spent plants or buy a sack (C)';
    return null;
  }
  if (!spend(state)) return null;
  state.compost -= 1;
  for (const t of columnTiles(state, bed, col)) t.fertility = Math.min(FERTILITY_MAX, t.fertility + COMPOST_GAIN);
  return { kind: 'compost', bed, col };
}

export function clearColumn(state, bed, col) {
  const planted = columnTiles(state, bed, col).filter((t) => t.crop);
  if (planted.length === 0) {
    state.message = 'Nothing to dig up there';
    return null;
  }
  if (!spend(state)) return null;
  for (const t of planted) {
    if (t.dead) state.compost += 1;
    Object.assign(t, { crop: null, age: 0, dry: 0, dead: false });
  }
  return { kind: 'clear', bed, col };
}

/** The crop most of a bed holds, and its average soil, for the bed's name plate. */
export function bedSummary(state, bed) {
  const tiles = state.tiles.filter((t) => t.bed === bed);
  const count = {};
  let fert = 0;
  for (const t of tiles) {
    fert += t.fertility;
    if (t.crop) count[t.crop] = (count[t.crop] ?? 0) + 1;
  }
  const main = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  return { main: main ? CROPS[main].name : 'Fallow', soil: Math.round(fert / tiles.length) };
}
